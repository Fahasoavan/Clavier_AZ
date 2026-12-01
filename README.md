# Clavier AZ+

Application mobile de vente terrain pour petites entreprises : catalogue produits, facture PDF et suivi des livraisons, pilotés depuis un clavier AZERTY tactile et une API multi-entreprises.

Projet réalisé en 2025 dans le cadre d'un stage. Les données du dépôt sont des données de démonstration.

## Ce que fait l'application

- **Connexion par entreprise** : chaque compte ouvre sa propre base PostgreSQL (catalogue et prix isolés).
- **Catalogue** : types de produits, fiche produit avec prix, remise, TVA, frais et délai de livraison.
- **Clavier AZ+** : clavier AZERTY intégré (modes abc / ABC / spécial), pensé pour la saisie rapide sur le terrain.
- **Facture** : sélection de produits, nom du client, total, génération d'un PDF partageable.
- **Livraison** : liste de colis à livrer avec cases à cocher et compteur d'avancement.

## Architecture

```
.
├─ main.py, models.py, database.py   API FastAPI + SQLAlchemy
├─ create_users.py                    bases, tables et comptes de démonstration
├─ insert.py                          import du catalogue depuis un fichier Excel
└─ ClavierVendeur/                    application Expo / React Native
   ├─ App.js                           écrans et logique de vente
   ├─ components/                      clavier, catalogue, facture, livraison
   ├─ hooks/useClavier.js              disposition et modes du clavier
   └─ services/                        client HTTP et génération PDF
```

- **Mobile** : React Native 0.81 / Expo SDK 54, JavaScript.
- **Backend** : FastAPI, SQLAlchemy, PostgreSQL.
- **Documents** : `expo-print` + partage natif pour les factures PDF.
- **Multi-entreprises** : une base PostgreSQL par entreprise, sélectionnée après connexion.

## Démarrage

### 1. Configuration

```bash
cp .env.example .env
```

Renseigner la connexion PostgreSQL et un mot de passe pour les comptes de démonstration (`SEED_PASSWORD`).

### 2. Base de données

```bash
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt

python create_users.py       # bases AZSelly / AZSelly2, tables et comptes
python insert.py             # catalogue de démonstration (21 produits)
```

### 3. API

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 5000
```

L'API expose `/login`, `/types`, `/produits`, `/produits/{id}` et `/produits/type/{type}`. La base ciblée est passée par `database_name` (query) ou `x-database-name` (header), après validation du nom.

Les comptes de démonstration sont créés par `create_users.py` (`demo1`, `demo2`), avec le mot de passe défini dans `SEED_PASSWORD`.

### 4. Application mobile

```bash
cd ClavierVendeur
npm install
npm start
```

Définir l'adresse de l'API dans `ClavierVendeur/.env` :

```bash
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000   # émulateur Android
# EXPO_PUBLIC_API_URL=http://192.168.1.20:5000  # téléphone sur le même réseau
```

## État du projet

Démo fonctionnelle installée et testée sur un appareil Android : parcours complet de vente, backend local et données de démonstration. L'application n'a pas été publiée sur un store.

Limites connues avant une mise en production :

- pas de jeton de session : l'API reste ouverte à qui connaît son adresse ;
- HTTP sur le réseau local ;
- facture multi-produits générée produit par produit au lieu d'un document unique ;
- identifiants d'application et icône à finaliser.
