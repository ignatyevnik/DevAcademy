using System.Diagnostics;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();
app.UseCors();

// Один прогон за раз: компиляция тяжёлая, а сервис учебный.
var gate = new SemaphoreSlim(1, 1);
const int MaxCodeLength = 20_000;
var apiKey = Environment.GetEnvironmentVariable("JUDGE_API_KEY");

app.MapGet("/health", () => Results.Ok(new { ok = true, service = "devacademy-judge" }));

app.MapPost("/run", async (RunRequest request, HttpContext context) =>
{
    if (!string.IsNullOrEmpty(apiKey) &&
        context.Request.Headers["X-Judge-Key"].ToString() != apiKey)
    {
        return Results.Unauthorized();
    }

    if (string.IsNullOrWhiteSpace(request.Code))
    {
        return Results.BadRequest(new { error = "code пустой" });
    }
    if (request.Code.Length > MaxCodeLength)
    {
        return Results.BadRequest(new { error = $"code длиннее {MaxCodeLength} символов" });
    }

    var language = (request.Language ?? "csharp").Trim().ToLowerInvariant();
    if (language is not ("csharp" or "c"))
    {
        return Results.BadRequest(new { error = "language: поддерживаются csharp и c" });
    }

    var timeoutMs = Math.Clamp(request.TimeoutMs ?? 10_000, 1_000, 20_000);
    await gate.WaitAsync(context.RequestAborted);
    var tempDir = Path.Combine(Path.GetTempPath(), "devacademy-judge", Guid.NewGuid().ToString("N"));
    try
    {
        Directory.CreateDirectory(tempDir);
        RunResult result;
        if (language == "c")
        {
            var compiler = FindCompiler();
            if (compiler is null)
            {
                return Results.Problem("C-компилятор не найден: установите gcc/cc (в Docker-образе он уже есть).");
            }

            await File.WriteAllTextAsync(
                Path.Combine(tempDir, "main.c"),
                request.Code,
                context.RequestAborted);

            var outputName = OperatingSystem.IsWindows() ? "app.exe" : "app";
            var compile = await RunProcessWithArgsAsync(
                compiler,
                ["-std=c17", "-O2", "-pipe", "-o", outputName, "main.c"],
                tempDir,
                timeoutMs,
                context.RequestAborted);

            var compiledPath = Path.Combine(tempDir, outputName);
            if (compile.ExitCode != 0 || compile.TimedOut || !File.Exists(compiledPath))
            {
                result = new RunResult(
                    Stdout: compile.Stdout,
                    Stderr: compile.Stderr,
                    ExitCode: compile.ExitCode,
                    DurationMs: compile.DurationMs,
                    TimedOut: compile.TimedOut);
            }
            else
            {
                var executable = OperatingSystem.IsWindows() ? compiledPath : "./app";
                result = await RunProcessWithArgsAsync(
                    executable,
                    [],
                    tempDir,
                    timeoutMs,
                    context.RequestAborted);
            }
        }
        else
        {
            await File.WriteAllTextAsync(
                Path.Combine(tempDir, "JudgeApp.csproj"),
                """
                <Project Sdk="Microsoft.NET.Sdk">
                  <PropertyGroup>
                    <OutputType>Exe</OutputType>
                    <TargetFramework>net10.0</TargetFramework>
                    <ImplicitUsings>enable</ImplicitUsings>
                    <Nullable>enable</Nullable>
                    <InvariantGlobalization>true</InvariantGlobalization>
                  </PropertyGroup>
                </Project>
                """,
                context.RequestAborted);
            await File.WriteAllTextAsync(
                Path.Combine(tempDir, "Program.cs"),
                request.Code,
                context.RequestAborted);

            var psi = new ProcessStartInfo("dotnet")
            {
                WorkingDirectory = tempDir,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            };
            psi.ArgumentList.Add("run");
            psi.ArgumentList.Add("-c");
            psi.ArgumentList.Add("Release");
            psi.ArgumentList.Add("--nologo");
            psi.Environment["DOTNET_CLI_TELEMETRY_OPTOUT"] = "1";
            psi.Environment["DOTNET_NOLOGO"] = "1";
            psi.Environment["DOTNET_SKIP_FIRST_TIME_EXPERIENCE"] = "1";

            result = await RunProcessAsync(psi, timeoutMs, context.RequestAborted);
        }

        return Results.Ok(result);
    }
    catch (Exception error)
    {
        return Results.Problem(error.Message);
    }
    finally
    {
        gate.Release();
        TryDeleteDirectory(tempDir);
    }
});

app.Run();

static string? FindCompiler()
{
    foreach (var candidate in new[] { "gcc", "cc", "clang" })
    {
        try
        {
            using var probe = Process.Start(new ProcessStartInfo(candidate, "--version")
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            });
            if (probe is null) continue;
            probe.WaitForExit(2000);
            if (!probe.HasExited)
            {
                try { probe.Kill(entireProcessTree: true); } catch { /* ignore */ }
                continue;
            }
            if (probe.ExitCode == 0) return candidate;
        }
        catch
        {
            // компилятора нет — пробуем следующий
        }
    }
    return null;
}

static async Task<RunResult> RunProcessAsync(ProcessStartInfo psi, int timeoutMs, CancellationToken ct)
{
    using var process = new Process { StartInfo = psi };
    var stdout = new StringBuilder();
    var stderr = new StringBuilder();
    process.OutputDataReceived += (_, e) => { if (e.Data is not null) stdout.AppendLine(e.Data); };
    process.ErrorDataReceived += (_, e) => { if (e.Data is not null) stderr.AppendLine(e.Data); };
    process.Start();
    process.BeginOutputReadLine();
    process.BeginErrorReadLine();

    var stopwatch = Stopwatch.StartNew();
    var exitTask = process.WaitForExitAsync(ct);
    var winner = await Task.WhenAny(exitTask, Task.Delay(timeoutMs, ct));
    var timedOut = winner != exitTask;
    if (timedOut)
    {
        try { process.Kill(entireProcessTree: true); } catch { /* процесс уже завершился */ }
    }
    else
    {
        // Дожидаемся асинхронного чтения хвоста stdout/stderr.
        await process.WaitForExitAsync();
    }
    stopwatch.Stop();

    return new RunResult(
        Stdout: stdout.ToString().TrimEnd(),
        Stderr: stderr.ToString().TrimEnd(),
        ExitCode: timedOut ? -1 : process.ExitCode,
        DurationMs: stopwatch.ElapsedMilliseconds,
        TimedOut: timedOut);
}

static async Task<RunResult> RunProcessWithArgsAsync(
    string fileName,
    IEnumerable<string> args,
    string workingDirectory,
    int timeoutMs,
    CancellationToken ct)
{
    var psi = new ProcessStartInfo(fileName)
    {
        WorkingDirectory = workingDirectory,
        RedirectStandardOutput = true,
        RedirectStandardError = true,
        UseShellExecute = false,
        CreateNoWindow = true,
    };
    foreach (var arg in args) psi.ArgumentList.Add(arg);
    return await RunProcessAsync(psi, timeoutMs, ct);
}

static void TryDeleteDirectory(string path)
{
    for (var attempt = 0; attempt < 3; attempt++)
    {
        try
        {
            if (Directory.Exists(path)) Directory.Delete(path, recursive: true);
            return;
        }
        catch
        {
            Thread.Sleep(100);
        }
    }
}

record RunRequest(string Code, int? TimeoutMs, string? Language);
record RunResult(string Stdout, string Stderr, int ExitCode, long DurationMs, bool TimedOut);


