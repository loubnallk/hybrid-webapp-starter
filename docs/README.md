# Plateforme de gestion & consultation de ressources pédagogiques

Ce dépôt contient une **application web hybride** conforme au cahier des charges (Frontend jQuery + Backend PHP).

## Deux modes de fonctionnement

1. **Sans backend (par défaut)** : lecture/affichage depuis `frontend/data/resources.json` + favoris & compteur de clics via `localStorage`.
2. **Avec backend PHP** : activer le badge **Backend ON** dans l'UI (bouton en haut à droite). Les ressources sont alors lues/écrites via une API PHP (SQLite).

## Lancer en local

### Option A — Frontend seul
- Ouvrez `frontend/index.html` dans votre navigateur (double‑clic).

### Option B — Frontend + Backend PHP
- Installez PHP 8+.
- Démarrez un serveur local à la racine du projet :
  ```bash
  php -S localhost:8080 -t .
  ```
- Seed (facultatif) : `php backend/seed.php`
- Ouvrez `http://localhost:8080/frontend/`

## Structure
```
frontend/
  index.html
  assets/
    css/style.css
    js/app.js
  data/resources.json
backend/
  api.php
  seed.php
docs/
  guide.md
```

## Sécurité
- CORS ouvert pour faciliter les tests. À restreindre en prod.
- Protéger l'API (authentification, validation d'inputs) avant déploiement réel.
