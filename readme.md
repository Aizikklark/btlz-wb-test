# WB Tariffs Service

Сервис для регулярного получения тарифов WB (короба) и выгрузки актуальных данных в Google-таблицы.  
Хранение истории по дням в PostgreSQL. Автоматический запуск в Docker одной командой.

## Что делает сервис

- Ежечасно забирает тарифы `https://common-api.wildberries.ru/api/v1/tariffs/box?date=YYYY-MM-DD` и записывает в БД:
  - `day`, `warehouse`, `boxtype`, `tariff_code`, `coefficient`, `payload`, `updated_at`.
- Держит историю по дням (за текущий день данные обновляются, не дублируются).
- По расписанию экспортирует актуальные тарифы в одно или N Google-таблиц (IDs лежат в таблице `spreadsheets`).
- В таблицах пишет на лист **`stocks_coefs`**, отсортировано по `coefficient` (по возрастанию).

## Стек

- Node.js + TypeScript
- PostgreSQL + Knex (миграции/сиды)
- Axios (WB API)
- Google Sheets API (service account)
- node-cron
- Docker / Docker Compose

## Быстрый старт

> Требуется Docker Desktop.

1. Склонировать репозиторий.
2. Создать файл `.env` на основе `example.env` и заполнить:
   ```env
   DATABASE_URL=postgres://postgres:postgres@db:5432/postgres
   POSTGRES_PORT=5432
   POSTGRES_DB=postgres
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=postgres

   APP_PORT=5000

   # путь к ключу сервис-аккаунта Google
   GOOGLE_APPLICATION_CREDENTIALS=./gcp-service-account.json

   # (опционально) список ID таблиц, если не хотите заносить через сид/БД (через запятую)
   GOOGLE_SHEETS_IDS=
   
   # токен WB (Bearer)
   WB_TOKEN=ВАШ_WB_JWT_ТОКЕН
