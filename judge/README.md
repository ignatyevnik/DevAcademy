# Judge для DevAcademy (C# и C)

Минимальный сервис выполнения C#- и C-программ для задач DevAcademy: принимает исходник, компилирует и запускает его, возвращает stdout/stderr/exit code.

## Запуск локально

```bash
# из корня репозитория
dotnet run --project judge/Judge.csproj --urls http://127.0.0.1:5188
```

Проверка:

```bash
curl http://127.0.0.1:5188/health
curl -X POST http://127.0.0.1:5188/run \
  -H 'Content-Type: application/json' \
  -d '{"code":"Console.WriteLine(\"Hello, C#!\");","timeoutMs":10000}'
```

Клиент по умолчанию обращается к `http://127.0.0.1:5188`. Для другого адреса задайте при сборке:

```bash
VITE_JUDGE_URL=https://judge.example.com npm run build
```

## Контракт

`POST /run`

```json
{ "code": "Console.WriteLine(1);", "timeoutMs": 10000, "language": "csharp" }
```

`language`: `csharp` (по умолчанию) или `c`. Для C сервис вызывает `gcc` (или `cc`/`clang`), затем запускает бинарник.

Ответ:

```json
{
  "stdout": "1",
  "stderr": "",
  "exitCode": 0,
  "durationMs": 1200,
  "timedOut": false
}
```

Ограничения: код ≤ 20 000 символов, таймаут 1–20 с, один прогон одновременно (учебная нагрузка). Ошибки компиляции приходят в `stdout`/`stderr` с ненулевым `exitCode`.

## Безопасность

Сервис **исполняет произвольный C#-код** через `dotnet run`. Не выставляйте его в интернет без изоляции:

- запускайте в контейнере/VM с ограничениями CPU/RAM и без доступа к внутренней сети;
- используйте отдельного пользователя и read-only каталоги, кроме временного;
- ставьте `JUDGE_API_KEY` и передавайте `X-Judge-Key`;
- ограничьте CORS и rate limit на reverse proxy;
- не храните секреты в среде judge-контейнера.

`Dockerfile` использует SDK-образ (в нём есть `dotnet run`, необходимый для компиляции), поэтому образ большой. Для публичного продакшена лучше отдельный worker-пул с очередью и более сильной изоляцией (gVisor/Firecracker), чем этот учебный сервис.

## Docker

```bash
docker build -t devacademy-judge judge
docker run --rm -p 5188:8080 -e JUDGE_API_KEY=secret devacademy-judge
```

## CORS

По умолчанию разрешены любые origin (удобно для локальной разработки). На продакшене ограничьте политику в `Program.cs` или reverse proxy.
