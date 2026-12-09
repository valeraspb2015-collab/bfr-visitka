import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

import auth
import cards
import oauth
import uploads
from db import init_db
from seed import ensure_demo_data

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await ensure_demo_data()
    logger.info("база готова")
    yield


app = FastAPI(title="Визитки БФР", lifespan=lifespan)
for module in (auth, oauth, cards, uploads):
    app.include_router(module.router)


@app.get("/api/")
async def root():
    return {"message": "Визитки БФР API"}


@app.get("/api/health")
async def health():
    return {"ok": True}


origins = [x.strip() for x in (os.environ.get("CORS_ORIGINS") or "*").split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Раздача собранного фронтенда -------------------------------------------------
# На Replit всё живёт в одном процессе: FastAPI отдаёт и API, и готовую сборку React.
# Собрать фронт: cd frontend && npm run build
from pathlib import Path as _Path

from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

FRONTEND_DIR = _Path(
    os.environ.get("FRONTEND_DIR") or (_Path(__file__).parent.parent / "frontend" / "build")
).resolve()

if (FRONTEND_DIR / "index.html").is_file():
    if (FRONTEND_DIR / "static").is_dir():
        app.mount("/static", StaticFiles(directory=FRONTEND_DIR / "static"), name="static")

    @app.get("/{full_path:path}")
    async def spa(full_path: str):
        if full_path.startswith("api/"):
            return FileResponse(FRONTEND_DIR / "index.html", status_code=404)
        candidate = (FRONTEND_DIR / full_path).resolve()
        if full_path and FRONTEND_DIR in candidate.parents and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(FRONTEND_DIR / "index.html")
