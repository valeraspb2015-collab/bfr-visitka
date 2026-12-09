"""Демо-данные для проверки и показов: пара участников с визитками.

Включается переменной SEED_DEMO=1 (локально включена). На боевом сайте
не включайте — иначе появятся тестовые аккаунты с известным паролем.
"""
import json
import os
import uuid
from datetime import datetime, timezone

import bcrypt

from db import execute, fetch_one

DEMO_PASSWORD = "Passw0rd!"
DEMO_USERS = [
    ("owner1@example.com", "Валерий Усов", "Санкт-Петербург", "Невский проспект, 47",
     [("Студия у Невского", "Светлая студия после ремонта, окна во двор", 4500, ["Wi-Fi", "Кухня", "Стиральная машина"])]),
    ("owner2@example.com", "Анна Соколова", "Санкт-Петербург", "Некрасова, 30",
     [("Двушка на Некрасова", "Две комнаты в центре, тихий двор", 6200, ["Wi-Fi", "Парковка", "Кондиционер"])]),
]


def _card_payload(title: str, city: str, address: str, apartments) -> dict:
    return {
        "template": "classic",
        "title": title,
        "description": "Демонстрационная визитка для проверки работы сервиса.",
        "city": city,
        "address": address,
        "amenities": ["Wi-Fi"],
        "contacts": {"telegram": "demo_owner", "whatsapp": "", "max": "", "phone": ""},
        "coords": {"lat": 59.93, "lng": 30.36},
        "isDemo": True,
        "apartments": [
            {
                "id": str(uuid.uuid4()),
                "title": a[0],
                "description": a[1],
                "price": a[2],
                "photoUrls": [
                    "https://picsum.photos/seed/bfr-%d-1/1200/800" % (len(a[0]) + a[2]),
                    "https://picsum.photos/seed/bfr-%d-2/1200/800" % (len(a[0]) + a[2]),
                ],
                "amenities": a[3],
            }
            for a in apartments
        ],
    }


async def ensure_demo_data() -> None:
    if (os.environ.get("SEED_DEMO") or "").lower() not in ("1", "true", "yes"):
        return
    stamp = datetime.now(timezone.utc).isoformat()
    for email, name, city, address, apartments in DEMO_USERS:
        user = await fetch_one("SELECT id FROM users WHERE provider = 'password' AND email = :e", e=email)
        if not user:
            user_id = str(uuid.uuid4())
            await execute(
                """INSERT INTO users (id, email, name, provider, provider_id, password_hash, created_at, updated_at)
                   VALUES (:id, :email, :name, 'password', NULL, :ph, :ts, :ts)""",
                id=user_id,
                email=email,
                name=name,
                ph=bcrypt.hashpw(DEMO_PASSWORD.encode(), bcrypt.gensalt()).decode(),
                ts=stamp,
            )
        else:
            user_id = user["id"]
        has_card = await fetch_one("SELECT id FROM cards WHERE owner_id = :o LIMIT 1", o=user_id)
        if has_card:
            continue
        payload = _card_payload(
            f"Визитка {name.split()[0]}", city, address, apartments
        )
        payload["published"] = True
        slug = "demo-" + email.split("@")[0].replace("_", "-")
        await execute(
            """INSERT INTO cards (id, owner_id, slug, published, data, created_at, updated_at)
               VALUES (:id, :owner, :slug, 1, :data, :ts, :ts)""",
            id=str(uuid.uuid4()),
            owner=user_id,
            slug=slug,
            data=json.dumps(payload, ensure_ascii=False),
            ts=stamp,
        )
