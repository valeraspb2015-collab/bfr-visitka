import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import Response

from auth import current_user
from db import db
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
    await db.files.insert_one({
        "key": stored,
        "ownerId": user["id"],
        "contentType": file.content_type,
        "size": len(data),
        "isDeleted": False,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    })
    return {"url": f"/api/files/{stored}"}


@router.get("/files/{key:path}")
async def download(key: str):
    rec = await db.files.find_one({"key": key, "isDeleted": False}, {"_id": 0})
    if not rec:
        raise HTTPException(404, "Файл не найден")
    data, _ = await run_in_threadpool(get_store().get, key)
    return Response(data, media_type=rec["contentType"], headers={"Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff"})
