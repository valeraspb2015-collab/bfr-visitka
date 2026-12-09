# Визитки БФР

Конструктор страниц-визиток для хозяев квартир сообщества БФР. Участник регистрируется,
собирает визитку по одному из шести шаблонов, публикует её и получает ссылку `/v/<адрес>`,
которую можно отправить гостю или повесить в квартире QR-кодом.

## Что внутри

| Папка | Что это |
|---|---|
| `frontend/` | React 19 + CRA/craco, Tailwind, shadcn/ui. Экраны: вход, мои визитки, редактор, публичная страница |
| `backend/` | FastAPI: `auth.py` (вход, сессии), `cards.py` (визитки), `uploads.py` (фото), `storage.py` (хранилище), `db.py` (база), `seed.py` (демо-данные) |
| `backend/tests/` | Регрессионные тесты API: вход, CRUD, изоляция между участниками, публичная страница, загрузка фото |

## Стек

- **Фронтенд:** React 19, TypeScript, craco, Tailwind, shadcn/ui
- **Бэкенд:** FastAPI, SQLAlchemy (async), bcrypt, сессии в httpOnly cookie
- **База:** PostgreSQL на Replit; локально — SQLite, ничего ставить не нужно
- **Фото:** локальный диск по умолчанию; S3-совместимое хранилище — одной переменной

## Запуск локально

```bash
# 1. Зависимости фронтенда и сборка
cd frontend
npm install
npm run build           # соберёт frontend/build

# 2. Бэкенд
cd ../backend
python -m venv .venv && source .venv/Scripts/activate   # Windows
pip install -r requirements.txt
cp .env.example .env    # заполнить SESSION_SECRET

# 3. Старт: FastAPI отдаёт и API, и собранный фронтенд
python -m uvicorn server:app --host 127.0.0.1 --port 8000
```

Открыть http://127.0.0.1:8000. Демо-аккаунты (создаются при `SEED_DEMO=1`):
`owner1@example.com` и `owner2@example.com`, пароль `Passw0rd!`.

Разработка фронтенда отдельно: `npm start` в `frontend/`, запросы уйдут на
`REACT_APP_BACKEND_URL` (по умолчанию — тот же адрес).

## Запуск на Replit

1. Импортируйте репозиторий в Replit (Create → Import from GitHub).
2. В панели **Database** создайте PostgreSQL — Replit добавит `DATABASE_URL`.
3. В **Secrets** добавьте:
   - `SESSION_SECRET` — любая длинная случайная строка
   - `COOKIE_SECURE` — `true` (после подключения HTTPS-домена)
   - `CORS_ORIGINS` — `*` или адрес сайта
   - `PUBLIC_BASE_URL` — будущий адрес сайта
4. Нажмите **Run**: `start.sh` сам соберёт фронтенд (если нужно) и поднимет FastAPI на `$PORT`.

Строку `DATABASE_URL` из Replit при необходимости дополните драйвером:
`postgresql+asyncpg://...` — код понимает и `postgres://`, и `postgresql://`.

## API

| Метод | Путь | Что делает |
|---|---|---|
| POST | `/api/auth/register` | Регистрация по email и паролю |
| POST | `/api/auth/login` | Вход |
| POST | `/api/auth/logout` | Выход |
| GET | `/api/auth/me` | Текущий участник |
| POST | `/api/cards` | Создать визитку |
| GET | `/api/cards/mine` | Мои визитки |
| GET/PUT/DELETE | `/api/cards/{id}` | Читать, править, удалить свою |
| GET | `/api/public/{slug}` | Публичная визитка |
| POST | `/api/uploads` | Загрузить фото |
| GET | `/api/files/{key}` | Отдать фото |

## Переменные окружения

Смотрите `backend/.env.example`. Обязательная одна — `SESSION_SECRET`.
Без `DATABASE_URL` работает SQLite в `backend/data/bfr.db`.

## Что дальше по плану

- Вход через Яндекс ID и VK ID (заготовки уже есть, нужны ключи приложений)
- QR-код визитки для печати
- Подписка: бесплатный уровень и два платных, ограничения по числу объектов
- Каталог визиток внутри БФР и связка с объектами Гостьника
