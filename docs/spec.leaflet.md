# Spécification technique – Module Leaflet

## 1. Contexte
Ajout d'une page carte interactive permettant à un utilisateur authentifié 
de sauvegarder et consulter ses lieux favoris.

## 2. Évolutions de la base de données

### Nouvelle table : `Locations`
| Colonne     | Type    | Contraintes                    |
|-------------|---------|--------------------------------|
| id          | INTEGER | PK, auto-increment             |
| name        | STRING  | NOT NULL                       |
| description | TEXT    | NOT NULL                       |
| latitude    | FLOAT   | NOT NULL                       |
| longitude   | FLOAT   | NOT NULL                       |
| userId      | INTEGER | FK → Users.id, NOT NULL        |
| createdAt   | DATE    | auto                           |
| updatedAt   | DATE    | auto                           |

### Relation
- Un `User` peut avoir plusieurs `Location` (1-N)

## 3. Endpoints API

| Méthode | Route             | Auth | Description                  |
|---------|-------------------|------|------------------------------|
| GET     | /api/locations    | ✅   | Récupère les lieux de l'user |
| POST    | /api/locations    | ✅   | Ajoute un nouveau lieu       |

### POST /api/locations — body attendu
```json
{
  "name": "Tour Eiffel",
  "description": "Monument emblématique de Paris",
  "latitude": 48.8584,
  "longitude": 2.2945
}
```

### GET /api/locations — réponse
```json
[
  {
    "id": 1,
    "name": "Tour Eiffel",
    "description": "Monument emblématique de Paris",
    "latitude": 48.8584,
    "longitude": 2.2945,
    "userId": 1
  }
]
```

## 4. Validation Zod
- name : string, min 1 caractère
- description : string, min 1 caractère  
- latitude : number, entre -90 et 90
- longitude : number, entre -180 et 180

## 5. Frontend
- Librairie : react-leaflet
- Carte centrée sur Lyon (48.8566, 2.3522)
- Interaction : clic sur la carte → formulaire → ajout marqueur
- Hover marqueur → nom visible (tooltip)
- Clic marqueur → description visible (popup)