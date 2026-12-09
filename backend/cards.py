import re
import uuid
from datetime import datetime, timezone
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from pymongo.errors import DuplicateKeyError

from auth import current_user
from db import db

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


async def unique_slug(title: str, card_id: str) -> str:
    base = slugify(title)
    slug, n = base, 2
    while await db.cards.find_one({"slug": slug, "id": {"$ne": card_id}}, {"_id": 1}):
        slug, n = f"{base}-{n}", n + 1
    return slug


async def owned(card_id: str, user: dict) -> dict:
    doc = await db.cards.find_one({"id": card_id, "ownerId": user["id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Визитка не найдена")
    return doc


def ts() -> str:
    return datetime.now(timezone.utc).isoformat()


@router.post("/cards", response_model=CardOut, status_code=201)
async def create_card(body: CardIn, user: dict = Depends(current_user)):
    card_id = str(uuid.uuid4())
    doc = {**body.model_dump(), "id": card_id, "ownerId": user["id"], "createdAt": ts(), "updatedAt": ts()}
    for _ in range(3):
        doc["slug"] = await unique_slug(body.title, card_id)
        try:
            await db.cards.insert_one(dict(doc))
            return CardOut(**doc)
        except DuplicateKeyError:
            continue
    raise HTTPException(409, "Не удалось подобрать адрес визитки")


@router.get("/cards/mine", response_model=list[CardOut])
async def my_cards(user: dict = Depends(current_user)):
    docs = await db.cards.find({"ownerId": user["id"]}, {"_id": 0}).sort("updatedAt", -1).to_list(200)
    return [CardOut(**d) for d in docs]


@router.get("/cards/{card_id}", response_model=CardOut)
async def get_card(card_id: str, user: dict = Depends(current_user)):
    return CardOut(**await owned(card_id, user))


@router.put("/cards/{card_id}", response_model=CardOut)
async def update_card(card_id: str, body: CardIn, user: dict = Depends(current_user)):
    doc = await owned(card_id, user)
    # Slug follows the title until the card is first published, then stays fixed.
    slug = doc["slug"] if doc.get("published") else await unique_slug(body.title, card_id)
    update = {**body.model_dump(), "slug": slug, "updatedAt": ts()}
    try:
        await db.cards.update_one({"id": card_id, "ownerId": user["id"]}, {"$set": update})
    except DuplicateKeyError:
        raise HTTPException(409, "Такой адрес визитки уже занят, измените название")
    return CardOut(**{**doc, **update})


@router.delete("/cards/{card_id}")
async def delete_card(card_id: str, user: dict = Depends(current_user)):
    res = await db.cards.delete_one({"id": card_id, "ownerId": user["id"]})
    if not res.deleted_count:
        raise HTTPException(404, "Визитка не найдена")
    return {"ok": True}


@router.get("/public/{slug}", response_model=PublicCard)
async def public_card(slug: str):
    doc = await db.cards.find_one({"slug": slug, "published": True}, {"_id": 0, "ownerId": 0})
    if not doc:
        raise HTTPException(404, "Визитка не найдена")
    return PublicCard(**doc)
