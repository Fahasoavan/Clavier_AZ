"""
Charge le catalogue de démonstration (produits.xlsx) dans la base ciblée.

Usage :
    python insert.py
"""

import os

import pandas as pd
from dotenv import load_dotenv
from sqlalchemy import text

from database import DB_NAME, build_url, get_engine

load_dotenv()

engine = get_engine(os.getenv("SEED_DB_NAME", DB_NAME))
df = pd.read_excel("produits.xlsx")

with engine.begin() as conn:
    for _, row in df.iterrows():
        values = {
            key: (value.item() if hasattr(value, "item") else value)
            for key, value in row.to_dict().items()
        }
        conn.execute(
            text(
                """
                INSERT INTO produits (
                    id, image, nom, type, prix, remise, frais_livraison,
                    tva, total, zone_depart, temps_livraison, description
                )
                VALUES (
                    :id, :image, :nom, :type, :prix, :remise, :frais_livraison,
                    :tva, :total, :zone_depart, :temps_livraison, :description
                )
                ON CONFLICT (id) DO UPDATE SET
                    image = EXCLUDED.image,
                    nom = EXCLUDED.nom,
                    type = EXCLUDED.type,
                    prix = EXCLUDED.prix,
                    remise = EXCLUDED.remise,
                    frais_livraison = EXCLUDED.frais_livraison,
                    tva = EXCLUDED.tva,
                    total = EXCLUDED.total,
                    zone_depart = EXCLUDED.zone_depart,
                    temps_livraison = EXCLUDED.temps_livraison,
                    description = EXCLUDED.description
                """
            ),
            row.to_dict(),
        )

print(f"{len(df)} produits importés dans {os.getenv('SEED_DB_NAME', DB_NAME)}.")
