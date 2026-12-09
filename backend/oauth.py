"""Yandex ID and VK ID sign-in. Each provider is enabled only when its env keys are set."""
import base64
import hashlib
import json
import os
import secrets
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import RedirectResponse

from auth import start_session, upsert_oauth_user

router = APIRouter(prefix="/api/auth")

STATE_TTL = 600


def enabled(provider: str) -> bool:
    p = provider.upper()
    return bool(os.environ.get(f"{p}_CLIENT_ID") and os.environ.get(f"{p}_CLIENT_SECRET"))


def base_url() -> str:
    return os.environ["PUBLIC_BASE_URL"].rstrip("/")


def callback(provider: str) -> str:
    return f"{base_url()}/api/auth/{provider}/callback"


def fail(reason: str) -> RedirectResponse:
    return RedirectResponse(f"{base_url()}/login?auth_error={reason}", status_code=303)


def set_tmp(resp: RedirectResponse, name: str, value: str) -> None:
    resp.set_cookie(name, value, max_age=STATE_TTL, httponly=True, secure=os.environ["COOKIE_SECURE"].lower() == "true", samesite="lax", path="/api/auth")


def require(provider: str) -> None:
    if not enabled(provider):
        raise HTTPException(404, "Вход через этого провайдера не настроен")


@router.get("/providers")
async def providers():
    return {"password": True, "yandex": enabled("yandex"), "vk": enabled("vk")}


async def finish_login(provider: str, provider_id: str, email: str | None, name: str | None) -> RedirectResponse:
    user = await upsert_oauth_user(provider, provider_id, email, name)
    out = RedirectResponse(f"{base_url()}/", status_code=303)
    await start_session(out, user["id"])
    for c in ("oauth_state", "oauth_verifier"):
        out.delete_cookie(c, path="/api/auth")
    return out


@router.get("/yandex/start")
async def yandex_start():
    require("yandex")
    state = secrets.token_urlsafe(32)
    q = urlencode({
        "response_type": "code",
        "client_id": os.environ["YANDEX_CLIENT_ID"],
        "redirect_uri": callback("yandex"),
        "scope": "login:info login:email",
        "state": state,
    })
    resp = RedirectResponse(f"https://oauth.yandex.ru/authorize?{q}", status_code=302)
    set_tmp(resp, "oauth_state", state)
    return resp


@router.get("/yandex/callback")
async def yandex_callback(request: Request):
    require("yandex")
    q = request.query_params
    state, code = q.get("state"), q.get("code")
    if q.get("error") or not code or not state:
        return fail("cancelled")
    if not secrets.compare_digest(state, request.cookies.get("oauth_state") or ""):
        return fail("state")
    async with httpx.AsyncClient(timeout=15) as client:
        t = await client.post("https://oauth.yandex.ru/token", data={
            "grant_type": "authorization_code",
            "code": code,
            "client_id": os.environ["YANDEX_CLIENT_ID"],
            "client_secret": os.environ["YANDEX_CLIENT_SECRET"],
            "redirect_uri": callback("yandex"),
        })
        if t.status_code != 200:
            return fail("token")
        info = await client.get(
            "https://login.yandex.ru/info?format=json",
            headers={"Authorization": f"OAuth {t.json()['access_token']}"},
        )
        if info.status_code != 200:
            return fail("profile")
        y = info.json()
    pid = y.get("psuid") or str(y.get("id") or "")
    if not pid:
        return fail("profile")
    name = y.get("real_name") or y.get("display_name") or y.get("login")
    return await finish_login("yandex", pid, y.get("default_email"), name)


@router.get("/vk/start")
async def vk_start():
    require("vk")
    state = secrets.token_urlsafe(32)
    verifier = secrets.token_urlsafe(48)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
    q = urlencode({
        "response_type": "code",
        "client_id": os.environ["VK_CLIENT_ID"],
        "redirect_uri": callback("vk"),
        "state": state,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
        "scope": "email",
    })
    resp = RedirectResponse(f"https://id.vk.ru/authorize?{q}", status_code=302)
    set_tmp(resp, "oauth_state", state)
    set_tmp(resp, "oauth_verifier", verifier)
    return resp


def vk_params(request: Request) -> dict:
    q = request.query_params
    if q.get("payload"):
        raw = q["payload"] + "=" * (-len(q["payload"]) % 4)
        try:
            return json.loads(base64.urlsafe_b64decode(raw).decode())
        except ValueError:
            return {}
    return {k: q.get(k) for k in ("code", "state", "device_id", "error")}


@router.get("/vk/callback")
async def vk_callback(request: Request):
    require("vk")
    v = vk_params(request)
    code, state, device_id = v.get("code"), v.get("state"), v.get("device_id")
    verifier = request.cookies.get("oauth_verifier")
    if v.get("error") or not code or not state or not device_id or not verifier:
        return fail("cancelled")
    if not secrets.compare_digest(state, request.cookies.get("oauth_state") or ""):
        return fail("state")
    async with httpx.AsyncClient(timeout=15) as client:
        t = await client.post("https://id.vk.ru/oauth2/auth", data={
            "grant_type": "authorization_code",
            "code": code,
            "code_verifier": verifier,
            "client_id": os.environ["VK_CLIENT_ID"],
            "client_secret": os.environ["VK_CLIENT_SECRET"],
            "device_id": device_id,
            "redirect_uri": callback("vk"),
            "state": state,
        })
        if t.is_error or "access_token" not in t.json():
            return fail("token")
        token = t.json()
        info = await client.post(
            "https://id.vk.ru/oauth2/user_info",
            data={"access_token": token["access_token"], "client_id": os.environ["VK_CLIENT_ID"]},
        )
        vk = info.json().get("user", {}) if not info.is_error else {}
    pid = str(vk.get("user_id") or token.get("user_id") or "")
    if not pid:
        return fail("profile")
    name = " ".join(x for x in (vk.get("first_name"), vk.get("last_name")) if x) or None
    return await finish_login("vk", pid, vk.get("email"), name)
