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

// Один прогон за раз: компиляция C# тяжёлая, а сервис учебный.
var gate = new SemaphoreSlim(1, 1);
const int MaxCodeLength = 20_000;
var apiKey = Environment.GetEnvironmentVariable("JUDGE_API_KEY");

app.MapGet("/health", () => Results.Ok(new { ok = true, service = "devacademy-csharp-judge" }));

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

    var timeoutMs = Math.Clamp(request.TimeoutMs ?? 10_000, 1_000, 20_000);
    await gate.WaitAsync(context.RequestAborted);
    var tempDir = Path.Combine(Path.GetTempPath(), "devacademy-judge", Guid.NewGuid().ToString("N"));
    try
    {
        Directory.CreateDirectory(tempDir);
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

        using var process = new Process { StartInfo = psi };
        var stdout = new StringBuilder();
        var stderr = new StringBuilder();
        process.OutputDataReceived += (_, e) => { if (e.Data is not null) stdout.AppendLine(e.Data); };
        process.ErrorDataReceived += (_, e) => { if (e.Data is not null) stderr.AppendLine(e.Data); };
        process.Start();
        process.BeginOutputReadLine();
        process.BeginErrorReadLine();

        var stopwatch = Stopwatch.StartNew();
        var exitTask = process.WaitForExitAsync(context.RequestAborted);
        var winner = await Task.WhenAny(exitTask, Task.Delay(timeoutMs, context.RequestAborted));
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

        var result = new RunResult(
            Stdout: stdout.ToString().TrimEnd(),
            Stderr: stderr.ToString().TrimEnd(),
            ExitCode: timedOut ? -1 : process.ExitCode,
            DurationMs: stopwatch.ElapsedMilliseconds,
            TimedOut: timedOut);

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

record RunRequest(string Code, int? TimeoutMs);
record RunResult(string Stdout, string Stderr, int ExitCode, long DurationMs, bool TimedOut);
