from sqlalchemy import Column, Integer, String, Numeric, Text
from database import Base

class Produit(Base):
    __tablename__ = "produits"

    id = Column(Integer, primary_key=True, index=True)
    image = Column(Text)
    nom = Column(String(255), nullable=False)
    types = Column("type", String)
    prix = Column(Numeric(10, 2), nullable=False)
    remise = Column(Numeric(10, 2))
    frais_livraison = Column(Numeric(10, 2))
    tva = Column(Numeric(12, 2))
    total = Column(Numeric(10, 2))
    zone_depart = Column(String(100))
    temps_livraison = Column(String(50))
    description = Column(String(100))

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    database_name = Column(String(100), nullable=False)
    entreprise = Column(String(255), nullable=False)