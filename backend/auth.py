import hashlib
import hmac
import os
import re
import secrets
import uuid
from datetime import datetime, timedelta, timezone

import bcrypt
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field

from db import execute, fetch_one

router = APIRouter(prefix="/api/auth")

COOKIE_NAME = "bfr_session"
SESSION_DAYS = 30
MAX_FAILS = 5
LOCK_MINUTES = 15
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def now() -> datetime:
    return datetime.now(timezone.utc)


def iso(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat()


def token_hash(token: str) -> str:
    return hmac.new(os.environ["SESSION_SECRET"].encode(), token.encode(), hashlib.sha256).hexdigest()


async def start_session(response: Response, user_id: str) -> None:
    token = secrets.token_urlsafe(48)
    await execute(
        "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (:th, :uid, :exp)",
        th=token_hash(token),
        uid=user_id,
        exp=iso(now() + timedelta(days=SESSION_DAYS)),
    )
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=SESSION_DAYS * 86400,
        httponly=True,
        secure=(os.environ.get("COOKIE_SECURE", "false").lower() == "true"),
        samesite="lax",
        path="/",
    )


def public_user(u: dict) -> dict:
    return {"id": u["id"], "email": u.get("email"), "name": u.get("name"), "provider": u["provider"]}


async def current_user(request: Request) -> dict:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(401, "Требуется вход")
    session = await fetch_one(
        "SELECT token_hash, user_id, expires_at FROM sessions WHERE token_hash = :th",
        th=token_hash(token),
    )
    if not session or session["expires_at"] < iso(now()):
        raise HTTPException(401, "Сессия истекла")
    user = await fetch_one(
        "SELECT id, email, name, provider FROM users WHERE id = :id", id=session["user_id"]
    )
    if not user:
        raise HTTPException(401, "Пользователь не найден")
    return user


async def upsert_oauth_user(provider: str, provider_id: str, email: str | None, name: str | None) -> dict:
    """Создаёт или обновляет участника, пришедшего через внешний вход (Яндекс, VK)."""
    existing = await fetch_one(
        "SELECT id, email, name, provider FROM users WHERE provider = :p AND provider_id = :pid",
        p=provider,
        pid=provider_id,
    )
    stamp = iso(now())
    if existing:
        await execute(
            "UPDATE users SET email = :email, name = :name, updated_at = :ts WHERE id = :id",
            email=(email or "").lower() or None,
            name=name,
            ts=stamp,
            id=existing["id"],
        )
        return {**existing, "email": (email or "").lower() or None, "name": name}
    user_id = str(uuid.uuid4())
    await execute(
        """INSERT INTO users (id, email, name, provider, provider_id, password_hash, created_at, updated_at)
           VALUES (:id, :email, :name, :p, :pid, NULL, :ts, :ts)""",
        id=user_id,
        email=(email or "").lower() or None,
        name=name,
        p=provider,
        pid=provider_id,
        ts=stamp,
    )
    return {"id": user_id, "email": (email or "").lower() or None, "name": name, "provider": provider}


class Credentials(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=128)


def norm_email(email: str) -> str:
    e = email.strip().lower()
    if not EMAIL_RE.match(e):
        raise HTTPException(422, "Некорректный email")
    return e


@router.post("/register")
async def register(body: Credentials, response: Response):
    email = norm_email(body.email)
    if await fetch_one(
        "SELECT id FROM users WHERE provider = 'password' AND email = :email", email=email
    ):
        raise HTTPException(409, "Участник с таким email уже зарегистрирован")
    user_id = str(uuid.uuid4())
    stamp = iso(now())
    await execute(
        """INSERT INTO users (id, email, name, provider, provider_id, password_hash, created_at, updated_at)
           VALUES (:id, :email, NULL, 'password', NULL, :ph, :ts, :ts)""",
        id=user_id,
        email=email,
        ph=bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode(),
        ts=stamp,
    )
    await start_session(response, user_id)
    return {"id": user_id, "email": email, "name": None, "provider": "password"}


@router.post("/login")
async def login(body: Credentials, response: Response):
    email = norm_email(body.email)
    attempt = await fetch_one(
        "SELECT fails, locked_until FROM login_attempts WHERE email = :email", email=email
    )
    locked = attempt["locked_until"] if attempt else None
    if locked and locked > iso(now()):
        raise HTTPException(429, "Слишком много попыток. Попробуйте через 15 минут")
    user = await fetch_one(
        "SELECT id, email, name, provider, password_hash FROM users WHERE provider = 'password' AND email = :email",
        email=email,
    )
    if not user or not bcrypt.checkpw(body.password.encode(), (user["password_hash"] or "").encode()):
        fails = (attempt["fails"] if attempt and not locked else 0) + 1
        lock = iso(now() + timedelta(minutes=LOCK_MINUTES)) if fails >= MAX_FAILS else None
        if attempt:
            await execute(
                "UPDATE login_attempts SET fails = :f, locked_until = :lock WHERE email = :email",
                f=fails,
                lock=lock,
                email=email,
            )
        else:
            await execute(
                "INSERT INTO login_attempts (email, fails, locked_until) VALUES (:email, :f, :lock)",
                email=email,
                f=fails,
                lock=lock,
            )
        raise HTTPException(401, "Неверный email или пароль")
    await execute("DELETE FROM login_attempts WHERE email = :email", email=email)
    await start_session(response, user["id"])
    return public_user(user)


@router.post("/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get(COOKIE_NAME)
    if token:
        await execute("DELETE FROM sessions WHERE token_hash = :th", th=token_hash(token))
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
async def me(user: dict = Depends(current_user)):
    return public_user(user)
