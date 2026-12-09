# Regression tests for Визитки БФР: auth, cards CRUD/isolation, public, uploads, oauth providers
import io
import os
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
PNG = bytes.fromhex(
    "89504e470d0a1a0a0000000d4948445200000001000000010806000000"
    "1f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082"
)


def new_user():
    s = requests.Session()
    email = f"test_{uuid.uuid4().hex[:10]}@example.com"
    r = s.post(f"{API}/auth/register", json={"email": email, "password": "Passw0rd!"})
    assert r.status_code == 200, r.text
    return s, email


@pytest.fixture(scope="module")
def user_a():
    s, e = new_user()
    yield s
    for c in s.get(f"{API}/cards/mine").json():
        s.delete(f"{API}/cards/{c['id']}")


@pytest.fixture(scope="module")
def user_b():
    s, e = new_user()
    yield s
    for c in s.get(f"{API}/cards/mine").json():
        s.delete(f"{API}/cards/{c['id']}")


# --- Auth ---
class TestAuth:
    def test_register_cookie_httponly(self):
        email = f"test_{uuid.uuid4().hex[:10]}@example.com"
        r = requests.post(f"{API}/auth/register", json={"email": email, "password": "Passw0rd!"})
        assert r.status_code == 200
        assert r.json()["email"] == email
        sc = r.headers.get("set-cookie", "")
        assert "bfr_session=" in sc and "httponly" in sc.lower()
        assert "secure" in sc.lower()

    def test_register_duplicate_409(self):
        s, email = new_user()
        r = requests.post(f"{API}/auth/register", json={"email": email, "password": "Passw0rd!"})
        assert r.status_code == 409

    def test_login_me_logout(self):
        s, email = new_user()
        s2 = requests.Session()
        r = s2.post(f"{API}/auth/login", json={"email": email.upper(), "password": "Passw0rd!"})
        assert r.status_code == 200
        assert s2.get(f"{API}/auth/me").json()["email"] == email
        assert s2.post(f"{API}/auth/logout").status_code == 200
        assert s2.get(f"{API}/auth/me").status_code == 401

    def test_seed_login(self):
        r = requests.post(f"{API}/auth/login", json={"email": "owner1@example.com", "password": "Passw0rd!"})
        assert r.status_code == 200

    def test_wrong_password_and_lockout(self):
        s, email = new_user()
        codes = [requests.post(f"{API}/auth/login", json={"email": email, "password": "WrongPass1"}).status_code for _ in range(5)]
        assert codes == [401] * 5
        r = requests.post(f"{API}/auth/login", json={"email": email, "password": "Passw0rd!"})
        assert r.status_code == 429

    def test_me_unauth(self):
        assert requests.get(f"{API}/auth/me").status_code == 401

    def test_providers(self):
        r = requests.get(f"{API}/auth/providers")
        assert r.status_code == 200
        d = r.json()
        assert not d.get("yandex") and not d.get("vk"), d
        assert requests.get(f"{API}/auth/yandex/start", allow_redirects=False).status_code == 404


# --- Cards ---
class TestCards:
    def test_crud_slug_isolation(self, user_a, user_b):
        title = f"Квартиры у Моря TEST {uuid.uuid4().hex[:4]}"
        r1 = user_a.post(f"{API}/cards", json={"title": title, "city": "Сочи"})
        assert r1.status_code == 201, r1.text
        c1 = r1.json()
        assert c1["slug"].startswith("kvartiry-u-morya-test-")
        r2 = user_a.post(f"{API}/cards", json={"title": title})
        c2 = r2.json()
        assert c2["slug"] == c1["slug"] + "-2"
        # GET
        g = user_a.get(f"{API}/cards/{c1['id']}")
        assert g.status_code == 200 and g.json()["city"] == "Сочи"
        # isolation
        for m in ("get", "delete"):
            assert getattr(user_b, m)(f"{API}/cards/{c1['id']}").status_code == 404
        assert user_b.put(f"{API}/cards/{c1['id']}", json={"title": "hack"}).status_code == 404
        mine_b = user_b.get(f"{API}/cards/mine").json()
        assert all(c["id"] not in (c1["id"], c2["id"]) for c in mine_b)
        mine_a = [c["id"] for c in user_a.get(f"{API}/cards/mine").json()]
        assert c1["id"] in mine_a and c2["id"] in mine_a
        # PUT update
        body = {"title": title, "template": "sea", "apartments": [{"title": "TEST Apt", "price": 4500, "photoUrls": ["https://example.com/a.jpg"]}]}
        u = user_a.put(f"{API}/cards/{c1['id']}", json=body)
        assert u.status_code == 200
        g = user_a.get(f"{API}/cards/{c1['id']}").json()
        assert g["template"] == "sea" and g["apartments"][0]["price"] == 4500
        # DELETE
        assert user_a.delete(f"{API}/cards/{c2['id']}").status_code == 200
        assert user_a.get(f"{API}/cards/{c2['id']}").status_code == 404

    def test_unauth_cards(self):
        assert requests.get(f"{API}/cards/mine").status_code == 401
        assert requests.post(f"{API}/cards", json={}).status_code == 401

    def test_validation(self, user_a):
        r = user_a.post(f"{API}/cards", json={"title": "TEST", "apartments": [{"photoUrls": ["javascript:alert(1)"]}]})
        assert r.status_code == 422
        r = user_a.post(f"{API}/cards", json={"title": "TEST", "template": "bogus"})
        assert r.status_code == 422

    def test_public(self, user_a):
        c = user_a.post(f"{API}/cards", json={"title": f"TEST Public {uuid.uuid4().hex[:4]}"}).json()
        assert requests.get(f"{API}/public/{c['slug']}").status_code == 404
        body = {k: c[k] for k in ("title", "template")}
        body["published"] = True
        p = user_a.put(f"{API}/cards/{c['id']}", json=body).json()
        r = requests.get(f"{API}/public/{p['slug']}")
        assert r.status_code == 200
        d = r.json()
        assert "ownerId" not in d and "_id" not in d and d["slug"] == p["slug"]
        assert requests.get(f"{API}/public/no-such-slug-xyz").status_code == 404


# --- Uploads ---
class TestUploads:
    def test_upload_png_and_fetch(self, user_a):
        r = user_a.post(f"{API}/uploads", files={"file": ("t.png", io.BytesIO(PNG), "image/png")})
        assert r.status_code == 200, r.text
        url = r.json()["url"]
        assert url.startswith("/api/files/")
        g = requests.get(f"{BASE_URL}{url}")
        assert g.status_code == 200
        assert g.headers["content-type"].startswith("image/png")
        assert g.content == PNG

    def test_upload_unauth(self):
        r = requests.post(f"{API}/uploads", files={"file": ("t.png", io.BytesIO(PNG), "image/png")})
        assert r.status_code == 401

    def test_upload_text_rejected(self, user_a):
        r = user_a.post(f"{API}/uploads", files={"file": ("t.txt", io.BytesIO(b"hello"), "text/plain")})
        assert r.status_code == 415

    def test_file_missing(self):
        assert requests.get(f"{API}/files/bfr-vizitka/nope.png").status_code == 404
