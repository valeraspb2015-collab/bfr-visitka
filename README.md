# Визитки БФР

Многопользовательский сервис страниц-визиток для хозяев квартир. Участник входит по email и паролю (или через Яндекс ID / VK ID), создаёт визитки в редакторе, выбирает один из 6 шаблонов, загружает фото и публикует страницу по адресу `/v/{slug}`.

- **frontend/** — React + TypeScript (CRA + craco, Tailwind). Код визиток — `frontend/src/vizitka/`.
- **backend/** — FastAPI + MongoDB (motor). Сессии — httpOnly cookie.

## Возможности

- Регистрация и вход по email + паролю, выход; блокировка на 15 минут после 5 неудачных попыток.
- Вход через Яндекс ID и VK ID — включается, когда заданы ключи провайдера.
- «Мои визитки»: создание (пустой или из демо), редактирование, удаление.
- Редактор: шаблон, тексты, квартиры (цена, описание, фото, удобства), общие удобства, контакты, адрес и координаты, публикация.
- После сохранения показывается публичная ссылка и кнопка «Копировать». Кнопка «Заполнить демо» заменяет содержимое визитки демонстрационными данными.
- Публичная страница `/v/{slug}` — 6 шаблонов, кнопки связи, карта OpenStreetMap. Если визитки нет или она не опубликована — 404.

## API

| Метод | Путь | Доступ |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | все |
| GET | `/api/auth/me`, `/api/auth/providers` | все |
| GET | `/api/auth/yandex/start`, `/api/auth/vk/start` (+ `/callback`) | все |
| POST | `/api/cards` | участник |
| GET | `/api/cards/mine` | участник |
| GET / PUT / DELETE | `/api/cards/{id}` | только владелец |
| GET | `/api/public/{slug}` | все (только опубликованные) |
| POST | `/api/uploads` (multipart `file`, JPG/PNG/WEBP/GIF ≤ 8 МБ) | участник |
| GET | `/api/files/{key}` | все |

Коллекция `cards`: `ownerId, slug, template, title, description, city, address, apartments[{id,title,description,price,photoUrls[],amenities[]}], amenities[], contacts{telegram,whatsapp,max,phone}, coords{lat,lng}, published, isDemo, createdAt, updatedAt`.
`slug` строится транслитерацией названия и уникален; пока визитка не опубликована, он меняется вслед за названием, после публикации фиксируется.

## Переменные окружения

### backend/.env

| Переменная | Обязательна | Описание |
|---|---|---|
| `MONGO_URL` | да | строка подключения MongoDB |
| `DB_NAME` | да | имя базы данных |
| `SESSION_SECRET` | да | длинная случайная строка для подписи сессий (`python -c "import secrets;print(secrets.token_urlsafe(48))"`) |
| `COOKIE_SECURE` | да | `true` при HTTPS, `false` для локального http |
| `CORS_ORIGINS` | да | адреса фронтенда через запятую (не `*`, т.к. используются cookie) |
| `PUBLIC_BASE_URL` | да | внешний адрес сайта, например `https://vizitki.example.ru` (для OAuth-редиректов) |
| `STORAGE_BACKEND` | да | `s3` — любое S3-совместимое хранилище; `emergent` — хранилище Emergent |
| `S3_BUCKET` | при `s3` | имя бакета |
| `S3_ACCESS_KEY_ID` | при `s3` | ключ доступа |
| `S3_SECRET_ACCESS_KEY` | при `s3` | секретный ключ |
| `S3_ENDPOINT_URL` | при `s3`, не AWS | например `https://storage.yandexcloud.net` |
| `S3_REGION` | нет | например `ru-central1` |
| `EMERGENT_LLM_KEY` | при `emergent` | ключ хранилища Emergent |
| `YANDEX_CLIENT_ID`, `YANDEX_CLIENT_SECRET` | нет | включают вход через Яндекс ID. Redirect URI: `{PUBLIC_BASE_URL}/api/auth/yandex/callback`, права `login:info`, `login:email` |
| `VK_CLIENT_ID`, `VK_CLIENT_SECRET` | нет | включают вход через VK ID. Доверенный redirect URL: `{PUBLIC_BASE_URL}/api/auth/vk/callback` |

Модуль хранилища — `backend/storage.py`: интерфейс `put / get / delete` по ключу, реализации `S3ObjectStore` (boto3) и `EmergentObjectStore`.

### frontend/.env

| Переменная | Описание |
|---|---|
| `REACT_APP_BACKEND_URL` | адрес бэкенда без `/api`; пусто — тот же домен |

## Запуск локально

```bash
# backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # заполните переменные из таблицы выше
uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# frontend
cd frontend
npm install            # .npmrc уже содержит legacy-peer-deps=true
npm start              # dev-сервер на :3000
```

## Сборка фронтенда

```bash
npm run build          # обычная сборка
npm run build:plain    # сборка без оверлея Emergent (DISABLE_EMERGENT_OVERLAY=true)
```

Результат — `frontend/build/`. Раздавайте его любым статическим сервером с fallback на `index.html` (нужно для `/v/{slug}` и `/cards/{id}`), а `/api` проксируйте на бэкенд.
