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

## Где запускать: GitHub Pages vs контейнер

- **GitHub Pages** — только статические файлы, сервис там работать не может.
- **GitHub Actions** — может собрать и запушить образ в GHCR (workflow `Judge image`), но не держит постоянный API.
- **GitHub Codespaces** — может временно запустить контейнер и пробросить публичный порт; подходит для демо, но Codespace засыпает.
- **Постоянный вариант** — любой контейнер-хостинг (Fly.io, Render, Railway, VPS, Kubernetes) с HTTPS.

Образ после пуша в `main` доступен как:

```text
ghcr.io/ignatyevnik/devacademy-judge:latest
```

Запуск на VPS/любом Docker-хосте:

```bash
docker run -d --name devacademy-judge --restart unless-stopped \
  -p 8080:8080 -e JUDGE_API_KEY=secret \
  ghcr.io/ignatyevnik/devacademy-judge:latest
```

Дальше поставьте HTTPS-reverse-proxy (Caddy/Nginx) на `8080` и задайте в GitHub:
**Settings → Secrets and variables → Actions → Variables → `VITE_JUDGE_URL`** = `https://judge.example.com`.
CI передаст её в `npm run build`, и C/C#-задания будут ходить на этот адрес вместо localhost.

Для Fly.io:

```bash
fly launch --image ghcr.io/ignatyevnik/devacademy-judge:latest \
  --internal-port 8080 --no-deploy
fly secrets set JUDGE_API_KEY=secret
fly deploy
```

Важно: не публикуйте judge без лимитов и изоляции. Учебный сервис запускает произвольный код; для публичного трафика нужен контейнер/VM с ограничениями CPU/RAM, без доступа к внутренней сети и с rate limit на прокси.

## CORS

По умолчанию разрешены любые origin (удобно для локальной разработки). На продакшене ограничьте политику в `Program.cs` или reverse proxy.
