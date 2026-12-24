# SmartCRM

## Description

SmartCRM est une application web de gestion de la relation client (CRM), développée avec la stack MERN.

Elle permet de gérer les clients, les commerciaux, les opportunités de vente et les interactions commerciales.

## Fonctionnalités prévues

- Authentification sécurisée avec JWT et bcrypt.
- Gestion des rôles Admin et Commercial.
- Gestion des clients.
- Affectation des commerciaux aux clients.
- Gestion des opportunités commerciales.
- Suivi des interactions.
- Gestion des profils utilisateurs.

## Technologies

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt

### Frontend
- React
- Vite
- Tailwind CSS
- Redux Toolkit
- React Router
- Axios

### Déploiement
- MongoDB Atlas
- Render
- Vercel

## Structure du projet

- backend/ : API REST et logique métier.
- frontend/ : interface utilisateur React.

## Tests de l’interface

Installez les dépendances de `backend` et `frontend`. Pour le test d’intégration, installez Google Chrome et démarrez MongoDB en local sur `127.0.0.1:27017` sans authentification, accessible uniquement depuis la machine locale.

Depuis `frontend`, exécutez les commandes suivantes.

```sh
npm run lint
npm run build
npm run test:smoke
```

Le test lance Vite et Express en local. Il crée des comptes fictifs dans une base temporaire au nom aléatoire, puis supprime cette base à la fin du test. Il vérifie les parcours administrateur et commercial, les graphiques, la pagination et la mise en page de 320 à 1 440 pixels.

## Auteur

Mariem Jouili

## Statut

Projet en cours de développement.
