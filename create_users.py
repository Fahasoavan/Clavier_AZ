"""
Crée les bases de démonstration, les tables et les comptes vendeurs.

Usage :
    python create_users.py

Variables d'environnement (voir .env.example) :
    DB_HOST, DB_PORT, DB_USER, DB_PASSWORD
    SEED_PASSWORD   mot de passe commun aux comptes de démonstration
"""

import os
import re

import psycopg2
from dotenv import load_dotenv
from passlib.context import CryptContext
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from database import Base, DB_HOST, DB_NAME, DB_PASSWORD, DB_PORT, DB_USER, build_url
from models import Produit, User  # noqa: F401  (imported for table metadata)

load_dotenv()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

DEMO_USERS = [
    {
        "username": "demo1",
        "database_name": "AZSelly",
        "entreprise": "Entreprise démo 1",
    },
    {
        "username": "demo2",
        "database_name": "AZSelly2",
        "entreprise": "Entreprise démo 2",
    },
]


def ensure_database(name: str) -> None:
    if not re.fullmatch(r"[A-Za-z0-9_]+", name):
        raise ValueError(f"Nom de base invalide : {name}")
    conn = psycopg2.connect(
        dbname="postgres",
        user=DB_USER,
        password=DB_PASSWORD,
        host=DB_HOST,
        port=DB_PORT,
    )
    conn.autocommit = True
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT 1 FROM pg_database WHERE datname = %s", (name,))
            if cursor.fetchone() is None:
                cursor.execute(f'CREATE DATABASE "{name}"')
                print(f"Base créée : {name}")
            else:
                print(f"Base existante : {name}")
    finally:
        conn.close()


def main() -> None:
    password = os.getenv("SEED_PASSWORD")
    if not password:
        raise SystemExit("SEED_PASSWORD est requis pour créer les comptes de démonstration.")

    ensure_database(DB_NAME)
    for user in DEMO_USERS:
        ensure_database(user["database_name"])

    engine = create_engine(build_url(DB_NAME))
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    try:
        for user in DEMO_USERS:
            existing = session.query(User).filter(User.username == user["username"]).first()
            if existing:
                existing.password_hash = pwd_context.hash(password)
                existing.database_name = user["database_name"]
                existing.entreprise = user["entreprise"]
                print(f"Compte mis à jour : {user['username']}")
            else:
                session.add(User(password_hash=pwd_context.hash(password), **user))
                print(f"Compte créé : {user['username']}")
        session.commit()
    finally:
        session.close()

    # Chaque entreprise possède son propre catalogue.
    for user in DEMO_USERS:
        db_engine = create_engine(build_url(user["database_name"]))
        Base.metadata.create_all(bind=db_engine)

    print("Terminé. Lancez insert.py pour charger le catalogue de démonstration.")


if __name__ == "__main__":
    main()
