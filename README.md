# eco+

Site web pour suivre les décisions des mairies et leurs impacts écologiques et économiques : articles, recherche, graphiques, et modération par un administrateur.

Projet d'école (Epitech, 1re année), réalisé en équipe pendant un hackathon de product design.

**Ma part** : page d'ajout, page de graphiques, système d'administration avec modération des articles, liaison front / back.

## Stack

HTML, CSS et JavaScript, Node.js + Express, MySQL 8, Docker, scraping en Python.

## Lancer le projet

```bash
cp .env.example .env      # remplacer les valeurs change_me
docker compose up -d --build
```

| Page | Adresse |
|---|---|
| Accueil | http://localhost:8080/main/main.html |
| Ajouter un article | http://localhost:8080/add/add.html |
| Graphiques | http://localhost:8080/graph/graph.html |
| Administration | http://localhost:8080/admin/admin.html |
| API | http://localhost:3000/api/articles |

Les articles fournis sont **fictifs**. Les villes, scores et montants affichés sont générés pour la démonstration.

## API

| Méthode | Route | Effet |
|---|---|---|
| GET | `/api/articles` | liste les articles |
| GET | `/api/articles/:id` | un article |
| GET | `/api/articles/search?q=...` | recherche |
| POST | `/api/articles` | propose un article |
