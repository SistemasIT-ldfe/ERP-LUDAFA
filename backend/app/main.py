from fastapi import FastAPI
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database import get_engine

app = FastAPI(title="ERP LUDAFA")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/health/db", responses={503: {"description": "Base de datos no disponible"}})
def database_health():
    try:
        with get_engine().connect() as connection:
            if connection.scalar(text("SELECT 1")) == 1:
                return {"status": "ok"}
    except (ValueError, SQLAlchemyError, OSError):
        pass
    return JSONResponse(status_code=503, content={"status": "unavailable"})
