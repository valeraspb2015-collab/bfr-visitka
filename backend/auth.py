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

from db import db

router = APIRouter(prefix="/api/auth")

COOKIE_NAME = "bfr_session"
SESSION_DAYS = 30
MAX_FAILS = 5
LOCK_MINUTES = 15
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def now() -> datetime:
    return datetime.now(timezone.utc)


def token_hash(token: str) -> str:
    return hmac.new(os.environ["SESSION_SECRET"].encode(), token.encode(), hashlib.sha256).hexdigest()


async def start_session(response: Response, user_id: str) -> None:
    token = secrets.token_urlsafe(48)
    await db.sessions.insert_one(
        {"tokenHash": token_hash(token), "userId": user_id, "expiresAt": now() + timedelta(days=SESSION_DAYS)}
    )
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=SESSION_DAYS * 86400,
        httponly=True,
        secure=os.environ["COOKIE_SECURE"].lower() == "true",
        samesite="lax",
        path="/",
    )


def public_user(u: dict) -> dict:
    return {"id": u["id"], "email": u.get("email"), "name": u.get("name"), "provider": u["provider"]}


async def current_user(request: Request) -> dict:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(401, "Требуется вход")
    s = await db.sessions.find_one({"tokenHash": token_hash(token)})
    if not s or s["expiresAt"].replace(tzinfo=timezone.utc) < now():
        raise HTTPException(401, "Сессия истекла")
    u = await db.users.find_one({"id": s["userId"]}, {"_id": 0})
    if not u:
        raise HTTPException(401, "Пользователь не найден")
    return u


async def upsert_oauth_user(provider: str, provider_id: str, email: str | None, name: str | None) -> dict:
    doc = await db.users.find_one_and_update(
        {"provider": provider, "providerId": provider_id},
        {
            "$set": {"email": (email or "").lower() or None, "name": name, "updatedAt": now().isoformat()},
            "$setOnInsert": {"id": str(uuid.uuid4()), "createdAt": now().isoformat()},
        },
        upsert=True,
        return_document=True,
        projection={"_id": 0},
    )
    return doc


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
    if await db.users.find_one({"provider": "password", "email": email}):
        raise HTTPException(409, "Участник с таким email уже зарегистрирован")
    user = {
        "id": str(uuid.uuid4()),
        "email": email,
        "name": None,
        "provider": "password",
        "passwordHash": bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode(),
        "createdAt": now().isoformat(),
    }
    await db.users.insert_one(dict(user))
    await start_session(response, user["id"])
    return public_user(user)


@router.post("/login")
async def login(body: Credentials, response: Response):
    email = norm_email(body.email)
    att = await db.login_attempts.find_one({"email": email}) or {}
    locked = att.get("lockedUntil")
    if locked and locked.replace(tzinfo=timezone.utc) > now():
        raise HTTPException(429, "Слишком много попыток. Попробуйте через 15 минут")
    if locked:
        att = {}
    user = await db.users.find_one({"provider": "password", "email": email}, {"_id": 0})
    if not user or not bcrypt.checkpw(body.password.encode(), user["passwordHash"].encode()):
        fails = att.get("fails", 0) + 1
        update = {"fails": fails, "lockedUntil": now() + timedelta(minutes=LOCK_MINUTES) if fails >= MAX_FAILS else None}
        await db.login_attempts.update_one({"email": email}, {"$set": update}, upsert=True)
        raise HTTPException(401, "Неверный email или пароль")
    await db.login_attempts.delete_one({"email": email})
    await start_session(response, user["id"])
    return public_user(user)


@router.post("/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get(COOKIE_NAME)
    if token:
        await db.sessions.delete_one({"tokenHash": token_hash(token)})
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
async def me(user: dict = Depends(current_user)):
    return public_user(user)
