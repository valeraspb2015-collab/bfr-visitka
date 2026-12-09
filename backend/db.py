"""База данных: PostgreSQL (Replit) или SQLite для локальной разработки.

Один и тот же код работает с обоими: запросы через SQLAlchemy text(), типы простые
(TEXT/BLOB), JSON-поля хранятся строкой. DATABASE_URL задаёт подключение:

    sqlite+aiosqlite:///./data/bfr.db          — локально, без установки
    postgresql+asyncpg://user:pass@host/db     — Replit PostgreSQL
"""
import os
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text

load_dotenv(Path(__file__).parent / ".env")

ROOT = Path(__file__).parent
SCHEMA = [
    """CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT,
        name TEXT,
        provider TEXT NOT NULL,
        provider_id TEXT,
        password_hash TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )""",
    "CREATE UNIQUE INDEX IF NOT EXISTS users_provider_email ON users (provider, email)",
    "CREATE UNIQUE INDEX IF NOT EXISTS users_provider_identity ON users (provider, provider_id)",
    """CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TEXT NOT NULL
    )""",
    """CREATE TABLE IF NOT EXISTS login_attempts (
        email TEXT PRIMARY KEY,
        fails INTEGER NOT NULL DEFAULT 0,
        locked_until TEXT
    )""",
    """CREATE TABLE IF NOT EXISTS cards (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        published INTEGER NOT NULL DEFAULT 0,
        data TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )""",
    "CREATE INDEX IF NOT EXISTS cards_owner ON cards (owner_id, updated_at)",
    """CREATE TABLE IF NOT EXISTS files (
        key TEXT PRIMARY KEY,
        owner_id TEXT,
        content_type TEXT,
        size INTEGER,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
    )""",
]

_url = (os.environ.get("DATABASE_URL") or "").strip()
if not _url:
    data_dir = ROOT / "data"
    data_dir.mkdir(exist_ok=True)
    _url = f"sqlite+aiosqlite:///{(data_dir / 'bfr.db').as_posix()}"
elif _url.startswith("postgres://"):
    _url = _url.replace("postgres://", "postgresql+asyncpg://", 1)
elif _url.startswith("postgresql://") and "+asyncpg" not in _url:
    _url = _url.replace("postgresql://", "postgresql+asyncpg://", 1)

# Replit и другие хостинги дают строку вида ...?sslmode=require — asyncpg такого
# параметра не знает. Убираем его из адреса и включаем TLS отдельным флагом.
_connect_args: dict = {}
if _url.startswith("postgresql+asyncpg://") and "?" in _url:
    from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

    parts = urlsplit(_url)
    query = dict(parse_qsl(parts.query))
    sslmode = (query.pop("sslmode", "") or "").lower()
    query.pop("channel_binding", None)
    _url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment))
    if sslmode and sslmode != "disable":
        _connect_args["ssl"] = True

engine = create_async_engine(_url, pool_pre_ping=True, connect_args=_connect_args)


async def init_db() -> None:
    async with engine.begin() as conn:
        for stmt in SCHEMA:
            await conn.execute(text(stmt))


async def fetch_all(sql: str, **params: Any) -> list[dict]:
    async with engine.connect() as conn:
        res = await conn.execute(text(sql), params)
        return [dict(row._mapping) for row in res]


async def fetch_one(sql: str, **params: Any) -> Optional[dict]:
    rows = await fetch_all(sql, **params)
    return rows[0] if rows else None


async def execute(sql: str, **params: Any) -> int:
    async with engine.begin() as conn:
        res = await conn.execute(text(sql), params)
        return res.rowcount or 0
