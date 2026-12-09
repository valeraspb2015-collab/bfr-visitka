import asyncio
import logging
import os
from contextlib import suppress

from fastapi import FastAPI
from pymongo import ASCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

from db import client, db
import auth
import cards
import oauth
import uploads

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

INDEXES: dict[str, list[IndexModel]] = {
    "users": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel(
            [("provider", ASCENDING), ("email", ASCENDING)],
            name="password_email",
            unique=True,
            partialFilterExpression={"provider": "password"},
        ),
        IndexModel(
            [("provider", ASCENDING), ("providerId", ASCENDING)],
            name="oauth_identity",
            unique=True,
            partialFilterExpression={"providerId": {"$type": "string"}},
        ),
    ],
    "sessions": [
        IndexModel([("tokenHash", ASCENDING)], name="token", unique=True),
        IndexModel([("expiresAt", ASCENDING)], name="ttl", expireAfterSeconds=0),
    ],
    "login_attempts": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "cards": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("slug", ASCENDING)], name="slug", unique=True),
        IndexModel([("ownerId", ASCENDING), ("updatedAt", ASCENDING)], name="owner"),
    ],
    "files": [IndexModel([("key", ASCENDING)], name="key", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI(title="Визитки БФР")
for module in (auth, oauth, cards, uploads):
    app.include_router(module.router)


@app.get("/api/")
async def root():
    return {"message": "Визитки БФР API"}


app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ["CORS_ORIGINS"].split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())


@app.on_event("shutdown")
async def shutdown():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
