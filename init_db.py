from database import Base, engine
from models import Produit, User

print("Création des tables si elles n'existent pas déjà...")
Base.metadata.create_all(bind=engine)
print("✅ Tables créées avec succès.")
