from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401  (registers tables)
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers import auth, course, lessons, me
from app.seed import run_seed


@asynccontextmanager
async def lifespan(_):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        run_seed(db)
    yield


app = FastAPI(title="Duolingo Clone API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(me.router)
app.include_router(course.router)
app.include_router(lessons.router)


@app.get("/health")
def health():
    return {"status": "ok"}