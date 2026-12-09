# DevAcademy в auto-homelib

Короткая инструкция для локального запуска на домашнем сервере, где уже работает
`auto-homelib` (nginx на порту 24, сеть `homelib-net`).

## Вариант 1: готовый Docker-образ (рекомендуется)

Образ публикуется в GHCR:

```text
ghcr.io/ignatyevnik/devacademy-server:latest
```

Добавьте сервис в `docker-compose.yml` рядом с остальными:

```yaml
  devacademy:
    image: ghcr.io/ignatyevnik/devacademy-server:latest
    container_name: homelib-academy
    environment:
      COOKIE_SECURE: "0"      # 1 — если доступ идёт через HTTPS-прокси
      EMAIL_DEV_MODE: "1"     # код подтверждения печатается в docker logs
      # RESEND_API_KEY: "re_..."
      # MAIL_FROM: "DevAcademy <noreply@example.ru>"
    volumes:
      - /mnt/hdd2/docker/devacademy:/data
      # опционально: видео для блоков type: 'video'
      - /mnt/hdd2/docker/devacademy/media:/app/dist-server/videos:ro
    ports:
      - "8091:3001"
    networks:
      - homelib-net
    restart: unless-stopped
```

Перед запуском создайте каталог:

```bash
sudo mkdir -p /mnt/hdd2/docker/devacademy
sudo chown -R 1000:1000 /mnt/hdd2/docker/devacademy
docker compose up -d devacademy
docker logs -f homelib-academy
```

Приложение откроется на `http://IP-сервера:8091/`.

> `nginx` на порту 24 не нужно менять: сервис работает на отдельном порту и
> отдаёт статику + API с одного origin. Поэтому базовый путь `/` не конфликтует
> с дашбордом.

## Вариант 2: ZIP-сборка

В релизе `latest` лежит `devacademy-server.zip`. Распакуйте его и запустите:

```bash
unzip devacademy-server.zip -d devacademy
cd devacademy
cp .env.example .env
docker compose up --build -d
```

По умолчанию порт `3001`. Если он занят, измените `ports` в
`docker-compose.yml`. Для auto-homelib удобнее добавить в `.env`:

```env
PORT=3001
DATA_DIR=./data
COOKIE_SECURE=0
EMAIL_DEV_MODE=1
```

## Первый вход

1. Откройте `http://IP:8091/`.
2. Создайте администратора: имя, email, пароль.
3. Админ добавляет пользователей на `/admin`; остальные могут зарегистрироваться
   сами через email-код.
4. При `EMAIL_DEV_MODE=1` код виден в `docker logs homelib-academy`; для реальной
   почты задайте `RESEND_API_KEY` и `MAIL_FROM` (нужен интернет).

## Карточка в дашборде auto-homelib

В `nginx/dashboard.html`:

```html
<a href="#" class="service-card" target="_blank" rel="noopener" data-port="8091">
  <div class="service-icon">🧠</div>
  <div class="service-name">DevAcademy</div>
  <div class="service-port">:8091</div>
  <div class="service-note">Курсы • офлайн • прогресс</div>
</a>
```

`data-port` уже обрабатывается JS дашборда.

## Важно

- Не публикуйте `8091` в интернет без HTTPS: cookie с `COOKIE_SECURE=0` не
  защищена на публичном HTTP.
- База — SQLite в `/data/app.db` (в примере — `/mnt/hdd2/docker/devacademy`).
  Делайте бэкап каталога, а не только контейнера.
- Это отдельная авторизация DevAcademy, она не связана с логином FileBrowser.
- Обновление: `docker compose pull devacademy && docker compose up -d devacademy`
  (или скачайте новый ZIP и пересоберите).
