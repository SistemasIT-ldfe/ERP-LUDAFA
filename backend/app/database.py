import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL, Engine, create_engine
from sqlalchemy.orm import DeclarativeBase, Session

load_dotenv(Path(__file__).resolve().parents[1] / ".env", interpolate=False)


class Base(DeclarativeBase):
    pass


def database_url() -> URL:
    fields = ("DB_HOST", "DB_NAME", "DB_USER", "DB_PASSWORD")
    if not all(os.getenv(key) for key in fields):
        raise ValueError("Configuración de PostgreSQL incompleta")
    port = int(os.getenv("DB_PORT", "5432"))
    if not 1 <= port <= 65535:
        raise ValueError("Puerto inválido")
    return URL.create(
        "postgresql+psycopg",
        host=os.environ["DB_HOST"],
        port=port,
        database=os.environ["DB_NAME"],
        username=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        query={"connect_timeout": "5", "options": "-c statement_timeout=5000"},
    )


@lru_cache
def get_engine() -> Engine:
    return create_engine(database_url(), pool_pre_ping=True, pool_timeout=5, hide_parameters=True)


def get_session():
    with Session(get_engine()) as session:
        yield session
