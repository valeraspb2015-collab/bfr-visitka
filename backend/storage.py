"""Object storage with an S3-like interface: put / get / delete by key."""
import os
from typing import Protocol

import requests

APP_PREFIX = "bfr-vizitka"


class ObjectStore(Protocol):
    def put(self, key: str, data: bytes, content_type: str) -> str: ...
    def get(self, key: str) -> tuple[bytes, str]: ...
    def delete(self, key: str) -> None: ...


class EmergentObjectStore:
    def __init__(self) -> None:
        base = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
        self.url = base.rstrip("/") + "/objstore/api/v1/storage"
        self.emergent_key = os.environ["EMERGENT_LLM_KEY"]
        self._key: str | None = None

    def _storage_key(self, force: bool = False) -> str:
        if self._key and not force:
            return self._key
        r = requests.post(f"{self.url}/init", json={"emergent_key": self.emergent_key}, timeout=30)
        r.raise_for_status()
        self._key = r.json()["storage_key"]
        return self._key

    def _request(self, method: str, key: str, headers: dict | None = None, **kw) -> requests.Response:
        # A 404 may mean an expired storage key: re-init once and retry.
        for force in (False, True):
            h = {"X-Storage-Key": self._storage_key(force), **(headers or {})}
            r = requests.request(method, f"{self.url}/objects/{key}", headers=h, timeout=120, **kw)
            if r.status_code != 404 or force:
                r.raise_for_status()
                return r
        raise RuntimeError("unreachable")

    def put(self, key: str, data: bytes, content_type: str) -> str:
        return self._request("PUT", key, data=data, headers={"Content-Type": content_type}).json()["path"]

    def get(self, key: str) -> tuple[bytes, str]:
        r = self._request("GET", key)
        return r.content, r.headers.get("Content-Type", "application/octet-stream")

    def delete(self, key: str) -> None:
        # Emergent storage has no delete API; files are soft-deleted in the DB.
        return None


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
        _store = S3ObjectStore() if os.environ["STORAGE_BACKEND"] == "s3" else EmergentObjectStore()
    return _store
