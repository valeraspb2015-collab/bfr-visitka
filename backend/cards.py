import json
import re
import uuid
from datetime import datetime, timezone
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.exc import IntegrityError

from auth import current_user
from db import execute, fetch_all, fetch_one

router = APIRouter(prefix="/api")

TRANSLIT = dict(zip(
    "абвгдеёжзийклмнопрстуфхцчшщъыьэюя",
    ["a", "b", "v", "g", "d", "e", "e", "zh", "z", "i", "y", "k", "l", "m", "n", "o", "p", "r", "s", "t",
     "u", "f", "kh", "ts", "ch", "sh", "shch", "", "y", "", "e", "yu", "ya"],
))
URL_RE = re.compile(r"^(https?://|/api/files/)\S+$")

Str = lambda n: Field(default="", max_length=n)  # noqa: E731


class Apartment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), max_length=64)
    title: str = Str(200)
    description: str = Str(3000)
    price: int = Field(default=0, ge=0, le=10_000_000)
    photoUrls: list[str] = Field(default_factory=list, max_length=20)
    amenities: list[str] = Field(default_factory=list, max_length=40)

    @field_validator("photoUrls")
    @classmethod
    def check_urls(cls, v: list[str]) -> list[str]:
        v = [u.strip() for u in v if u.strip()]
        if any(len(u) > 2000 or not URL_RE.match(u) for u in v):
            raise ValueError("Фото должны быть ссылками http(s)")
        return v


class Contacts(BaseModel):
    telegram: str = Str(100)
    whatsapp: str = Str(40)
    max: str = Str(300)
    phone: str = Str(40)


class Coords(BaseModel):
    lat: Optional[float] = Field(default=None, ge=-90, le=90)
    lng: Optional[float] = Field(default=None, ge=-180, le=180)


class CardIn(BaseModel):
    template: Literal["base", "classic", "cozy", "premium", "sea", "minimal"] = "base"
    title: str = Str(200)
    description: str = Str(3000)
    city: str = Str(200)
    address: str = Str(300)
    apartments: list[Apartment] = Field(default_factory=list, max_length=50)
    amenities: list[str] = Field(default_factory=list, max_length=40)
    contacts: Contacts = Field(default_factory=Contacts)
    coords: Coords = Field(default_factory=Coords)
    published: bool = False
    isDemo: bool = False


class CardOut(CardIn):
    id: str
    ownerId: str
    slug: str
    createdAt: str
    updatedAt: str


class PublicCard(CardIn):
    slug: str


def slugify(title: str) -> str:
    s = "".join(TRANSLIT.get(ch, ch) for ch in title.lower())
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:50].strip("-")
    return s or "vizitka"


def ts() -> str:
    return datetime.now(timezone.utc).isoformat()


async def unique_slug(title: str, card_id: str) -> str:
    base = slugify(title)
    slug, n = base, 2
    while await fetch_one("SELECT id FROM cards WHERE slug = :slug AND id <> :id", slug=slug, id=card_id):
        slug, n = f"{base}-{n}", n + 1
    return slug


def row_to_card(row: dict) -> dict:
    data = json.loads(row["data"])
    data.update(
        id=row["id"],
        ownerId=row["owner_id"],
        slug=row["slug"],
        published=bool(row["published"]),
        createdAt=row["created_at"],
        updatedAt=row["updated_at"],
    )
    return data


async def owned(card_id: str, user: dict) -> dict:
    row = await fetch_one(
        "SELECT id, owner_id, slug, published, data, created_at, updated_at FROM cards WHERE id = :id AND owner_id = :owner",
        id=card_id,
        owner=user["id"],
    )
    if not row:
        raise HTTPException(404, "Визитка не найдена")
    return row_to_card(row)


@router.post("/cards", response_model=CardOut, status_code=201)
async def create_card(body: CardIn, user: dict = Depends(current_user)):
    card_id = str(uuid.uuid4())
    stamp = ts()
    payload = body.model_dump()
    payload["published"] = bool(body.published)
    for _ in range(3):
        slug = await unique_slug(body.title, card_id)
        try:
            await execute(
                """INSERT INTO cards (id, owner_id, slug, published, data, created_at, updated_at)
                   VALUES (:id, :owner, :slug, :published, :data, :ts, :ts)""",
                id=card_id,
                owner=user["id"],
                slug=slug,
                published=int(bool(body.published)),
                data=json.dumps(payload, ensure_ascii=False),
                ts=stamp,
            )
            return CardOut(**{**payload, "id": card_id, "ownerId": user["id"], "slug": slug,
                              "createdAt": stamp, "updatedAt": stamp})
        except IntegrityError:
            continue
    raise HTTPException(409, "Не удалось подобрать адрес визитки")


@router.get("/cards/mine", response_model=list[CardOut])
async def my_cards(user: dict = Depends(current_user)):
    rows = await fetch_all(
        """SELECT id, owner_id, slug, published, data, created_at, updated_at
           FROM cards WHERE owner_id = :owner ORDER BY updated_at DESC LIMIT 200""",
        owner=user["id"],
    )
    return [CardOut(**row_to_card(r)) for r in rows]


@router.get("/cards/{card_id}", response_model=CardOut)
async def get_card(card_id: str, user: dict = Depends(current_user)):
    return CardOut(**await owned(card_id, user))


@router.put("/cards/{card_id}", response_model=CardOut)
async def update_card(card_id: str, body: CardIn, user: dict = Depends(current_user)):
    current = await owned(card_id, user)
    # Адрес следует за названием, пока визитка не опубликована; после публикации не меняется.
    slug = current["slug"] if current.get("published") else await unique_slug(body.title, card_id)
    payload = body.model_dump()
    payload["published"] = bool(body.published)
    stamp = ts()
    try:
        await execute(
            """UPDATE cards SET slug = :slug, published = :published, data = :data, updated_at = :ts
               WHERE id = :id AND owner_id = :owner""",
            slug=slug,
            published=int(bool(body.published)),
            data=json.dumps(payload, ensure_ascii=False),
            ts=stamp,
            id=card_id,
            owner=user["id"],
        )
    except IntegrityError:
        raise HTTPException(409, "Такой адрес визитки уже занят, измените название")
    return CardOut(**{**payload, "id": card_id, "ownerId": user["id"], "slug": slug,
                      "createdAt": current["createdAt"], "updatedAt": stamp})


@router.delete("/cards/{card_id}")
async def delete_card(card_id: str, user: dict = Depends(current_user)):
    deleted = await execute("DELETE FROM cards WHERE id = :id AND owner_id = :owner", id=card_id, owner=user["id"])
    if not deleted:
        raise HTTPException(404, "Визитка не найдена")
    return {"ok": True}


@router.get("/public/{slug}", response_model=PublicCard)
async def public_card(slug: str):
    row = await fetch_one(
        "SELECT id, owner_id, slug, published, data, created_at, updated_at FROM cards WHERE slug = :slug AND published = 1",
        slug=slug,
    )
    if not row:
        raise HTTPException(404, "Визитка не найдена")
    card = row_to_card(row)
    card.pop("ownerId", None)
    return PublicCard(**card)
