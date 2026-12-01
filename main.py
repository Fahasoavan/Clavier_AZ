import os

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db_session
from models import Produit, User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:8081,http://localhost:19006,http://localhost:3000",
    ).split(",")
    if origin.strip()
]

app = FastAPI(title="Clavier AZ+ API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def serialize_produit(p: Produit):
    return {
        "id": p.id,
        "image": p.image,
        "nom": p.nom,
        "types": p.types,
        "prix": float(p.prix),
        "remise": float(p.remise) if p.remise else 0,
        "frais_livraison": float(p.frais_livraison) if p.frais_livraison else 0,
        "tva": float(p.tva) if p.tva else 0,
        "total": float(p.total) if p.total else 0,
        "zone_depart": p.zone_depart,
        "temps_livraison": p.temps_livraison,
        "description": p.description,
        "lien_paiement": os.getenv("PAYMENT_LINK", ""),
    }


class LoginRequest(BaseModel):
    username: str
    password: str


@app.post("/login")
def login(data: LoginRequest):
    db: Session = get_db_session(os.getenv("DB_NAME", "AZSelly"))
    try:
        user = db.query(User).filter(User.username == data.username).first()
        if not user or not pwd_context.verify(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Identifiants invalides")
        return {
            "success": True,
            "message": "Connexion réussie",
            "database_name": user.database_name,
            "entreprise": user.entreprise,
        }
    finally:
        db.close()


@app.get("/types")
def get_types(database_name: str = Query(...)):
    db: Session = get_db_session(database_name)
    try:
        types = db.query(Produit.types).distinct().all()
        return [t[0] for t in types if t[0]]
    finally:
        db.close()


@app.get("/produits")
def get_all_produits(database_name: str = Query(...)):
    db: Session = get_db_session(database_name)
    try:
        return [serialize_produit(p) for p in db.query(Produit).all()]
    finally:
        db.close()


@app.get("/produits/{produit_id}")
def get_produit(produit_id: int, x_database_name: str = Header(...)):
    db: Session = get_db_session(x_database_name)
    try:
        produit = db.query(Produit).filter(Produit.id == produit_id).first()
        if not produit:
            raise HTTPException(status_code=404, detail="Produit non trouvé")
        return serialize_produit(produit)
    finally:
        db.close()


@app.get("/produits/type/{types_produit}")
def get_produits_by_types(types_produit: str, database_name: str = Query(...)):
    db: Session = get_db_session(database_name)
    try:
        produits = db.query(Produit).filter(Produit.types == types_produit).all()
        return [serialize_produit(p) for p in produits]
    finally:
        db.close()
