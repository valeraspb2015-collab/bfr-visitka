import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import Response

from auth import current_user
from db import execute, fetch_one
from storage import APP_PREFIX, get_store

router = APIRouter(prefix="/api")

ALLOWED = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}
MAX_BYTES = 8 * 1024 * 1024
MAGIC = {"jpg": [b"\xff\xd8\xff"], "png": [b"\x89PNG\r\n\x1a\n"], "webp": [b"RIFF"], "gif": [b"GIF87a", b"GIF89a"]}


@router.post("/uploads")
async def upload(file: UploadFile = File(...), user: dict = Depends(current_user)):
    ext = ALLOWED.get(file.content_type or "")
    if not ext:
        raise HTTPException(415, "Можно загружать только JPG, PNG, WEBP или GIF")
    data = await file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "Файл больше 8 МБ")
    if not any(data.startswith(m) for m in MAGIC[ext]) or (ext == "webp" and data[8:12] != b"WEBP"):
        raise HTTPException(415, "Файл не похож на изображение")
    key = f"{APP_PREFIX}/uploads/{user['id']}/{uuid.uuid4()}.{ext}"
    stored = await run_in_threadpool(get_store().put, key, data, file.content_type)
    await execute(
        """INSERT INTO files (key, owner_id, content_type, size, is_deleted, created_at)
           VALUES (:key, :owner, :ct, :size, 0, :ts)""",
        key=stored,
        owner=user["id"],
        ct=file.content_type,
        size=len(data),
        ts=datetime.now(timezone.utc).isoformat(),
    )
    return {"url": f"/api/files/{stored}"}


@router.get("/files/{key:path}")
async def download(key: str):
    rec = await fetch_one("SELECT content_type FROM files WHERE key = :key AND is_deleted = 0", key=key)
    if not rec:
        raise HTTPException(404, "Файл не найден")
    try:
        data, ctype = await run_in_threadpool(get_store().get, key)
    except FileNotFoundError:
        raise HTTPException(404, "Файл не найден")
    return Response(
        data,
        media_type=rec["content_type"] or ctype,
        headers={"Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff"},
    )
