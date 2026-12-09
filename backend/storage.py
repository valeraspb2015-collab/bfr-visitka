"""Хранилище файлов с интерфейсом put / get / delete по ключу.

По умолчанию файлы лежат на диске рядом с приложением (local) — на Replit это
работает без внешних сервисов. Если задать S3_* и STORAGE_BACKEND=s3, тот же
код начнёт писать в S3-совместимое хранилище, менять код не нужно.
"""
import os
from pathlib import Path
from typing import Protocol

APP_PREFIX = "bfr-vizitka"
LOCAL_DIR = Path(os.environ.get("UPLOADS_DIR") or (Path(__file__).parent / "uploads_store"))

CONTENT_TYPES = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
    ".webp": "image/webp", ".gif": "image/gif",
}


class ObjectStore(Protocol):
    def put(self, key: str, data: bytes, content_type: str) -> str: ...
    def get(self, key: str) -> tuple[bytes, str]: ...
    def delete(self, key: str) -> None: ...


class LocalObjectStore:
    """Файлы на диске: переживает перезапуск, не требует ключей."""

    def put(self, key: str, data: bytes, content_type: str) -> str:
        path = LOCAL_DIR / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return key

    def get(self, key: str) -> tuple[bytes, str]:
        path = (LOCAL_DIR / key).resolve()
        if LOCAL_DIR.resolve() not in path.parents:
            raise FileNotFoundError(key)
        if not path.is_file():
            raise FileNotFoundError(key)
        return path.read_bytes(), CONTENT_TYPES.get(path.suffix.lower(), "application/octet-stream")

    def delete(self, key: str) -> None:
        path = LOCAL_DIR / key
        if path.is_file():
            path.unlink()


class S3ObjectStore:
    def __init__(self) -> None:
        import boto3

        self.bucket = os.environ["S3_BUCKET"]
        self.s3 = boto3.client(
            "s3",
            endpoint_url=os.environ.get("S3_ENDPOINT_URL") or None,
            region_name=os.environ.get("S3_REGION") or None,
            aws_access_key_id=os.environ["S3_ACCESS_KEY_ID"],
            aws_secret_access_key=os.environ["S3_SECRET_ACCESS_KEY"],
        )

    def put(self, key: str, data: bytes, content_type: str) -> str:
        self.s3.put_object(Bucket=self.bucket, Key=key, Body=data, ContentType=content_type)
        return key

    def get(self, key: str) -> tuple[bytes, str]:
        obj = self.s3.get_object(Bucket=self.bucket, Key=key)
        return obj["Body"].read(), obj.get("ContentType", "application/octet-stream")

    def delete(self, key: str) -> None:
        self.s3.delete_object(Bucket=self.bucket, Key=key)


_store: ObjectStore | None = None


def get_store() -> ObjectStore:
    global _store
    if _store is None:
        backend = (os.environ.get("STORAGE_BACKEND") or "local").strip().lower()
        _store = S3ObjectStore() if backend == "s3" else LocalObjectStore()
    return _store
