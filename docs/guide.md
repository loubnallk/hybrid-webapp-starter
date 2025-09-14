# Guide d'utilisation

## Frontend (jQuery/Bootstrap)
- **Recherche instantanée** par titre, description, catégorie, auteur.
- **Filtres** par type et catégorie.
- **Tri** par titre, popularité (clics) ou date.
- **Modes d'affichage** cartes ou liste.
- **Favoris**: étoile dans chaque ressource (stocké en `localStorage`).
- **Compteur de clics** local: chaque clic sur *Ouvrir* incrémente le compteur.

## Ajouter une ressource
- Bouton **Ajouter** → remplir le formulaire → *Enregistrer*.
- En mode **Backend OFF** : l'ajout est **temporaire** en mémoire (pour persister, passez en Backend ON).
- En mode **Backend ON** : persistance en SQLite via l'API PHP.

## Backend (PHP + SQLite)
Endpoints (GET, JSON):
- `backend/api.php?action=list` → liste des ressources
- `backend/api.php?action=delete&id=...` → suppression
- `backend/api.php?action=click&id=...` → +1 clic

POST (JSON):
- `backend/api.php?action=save` → crée/remplace une ressource

## Base de données
- SQLite: `backend/database.sqlite` créé automatiquement.
- Table `resources(id, title, url, type, category, description, created_at, clicks)`.
