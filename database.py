import os
import re
from functools import lru_cache

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "AZSelly")

Base = declarative_base()


def build_url(database_name: str) -> URL:
    # The database name comes from the users table, but only after this check:
    # it is interpolated into the connection URL.
    if not re.fullmatch(r"[A-Za-z0-9_]+", database_name):
        raise ValueError("Invalid database name")
    return URL.create(
        "postgresql+psycopg2",
        username=DB_USER,
        password=DB_PASSWORD,
        host=DB_HOST,
        port=int(DB_PORT),
        database=database_name,
    )


@lru_cache(maxsize=None)
def get_engine(database_name: str):
    return create_engine(build_url(database_name))


engine = get_engine(DB_NAME)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db_session(database_name: str):
    return sessionmaker(autocommit=False, autoflush=False, bind=get_engine(database_name))()
