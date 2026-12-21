# Smart Stock Management

Application web de gestion de stock construite avec Vue 3, TypeScript et Vite. Elle couvre les produits, catégories, utilisateurs, ventes, campagnes, entrepôts, lots, alertes, tableaux de bord, authentification et notifications temps réel.

## Fonctionnalités

- Authentification JWT et contrôle d'accès par rôles.
- Tableau de bord, ventes et graphiques Chart.js.
- Gestion des produits, variantes, catégories, utilisateurs et campagnes.
- Gestion des entrées, sorties, lots et entrepôts.
- Alertes de stock et notifications Socket.IO.
- Recherche, filtres, pagination, modales, barcodes et thèmes clair/sombre.
- Interfaces françaises et anglaises avec vue-i18n.
- Chargement différé des vues pour réduire le bundle initial.

## Stack technique

- Vue 3 avec Composition API et SFC `<script setup>`.
- TypeScript 6.
- Vite 8.
- Nuxt UI 4, intégré directement à Vue + Vite (le projet ne migre pas vers Nuxt).
- Vue Router 5.
- Pinia 3.
- Tailwind CSS 4.
- Axios.
- Chart.js 4 avec vue-chartjs.
- VeeValidate 4 avec Zod.
- vue-i18n.
- Socket.IO Client.
- Tabler Icons et Kalimah Vue Icons.
- JSON Server pour les données locales de développement.

## Prérequis

- Node.js 22 ou une version compatible avec Vite 8.
- npm.
- Une API disponible pour les endpoints REST.
- Un serveur Socket.IO, facultatif pour le temps réel.

## Installation

```bash
npm install
```

Créer un fichier `.env.local` à partir de `.env.example`:

```dotenv
VITE_API_BASE_URL=https://api.example.com/api/v1
VITE_SOCKET_URL=https://api.example.com
```

Ne commitez jamais les secrets ou les valeurs d'environnement locales réelles.

## Commandes

```bash
npm run dev
npm run build
npm run preview
npm run server
```

- `dev`: démarre Vite en développement.
- `build`: vérifie TypeScript puis génère `dist/`.
- `preview`: sert localement la compilation de production.
- `server`: démarre JSON Server sur le port 3001.

## Interface Nuxt UI

Nuxt UI est configuré avec le plugin Vite dans `vite.config.ts`, le plugin Vue dans `src/main.ts` et les styles globaux dans `src/style.css`. L’application est enveloppée dans `<UApp>` pour les overlays et les notifications.

Les composants partagés utilisent notamment `UButton`, `UCard`, `UBadge`, `UInput`, `USelect`, `USelectMenu`, `UCheckbox`, `USwitch`, `UModal`, `USlideover`, `UPagination`, `UTable` et `UAlert`. Les interfaces existantes des wrappers sont conservées pour les pages métier.

## Structure principale

```text
src/
├── components/  Composants réutilisables
├── handler/     Schémas Zod et formatage des opérations
├── helpers/     Constantes, formatage, utilitaires et Socket.IO
├── hooks/       Hooks de pagination et récupération des données
├── layourts/    Structures principale et authentification
├── locales/     Traductions anglaise et française
├── router/      Routes, menu et gardes d'accès
├── store/       Stores Pinia
└── views/       Pages de l'application
```

## API et authentification

Le client Axios est configuré dans `src/store/api.ts`. Il utilise `VITE_API_BASE_URL`, ajoute le token Bearer enregistré dans le stockage local et redirige vers `/login` lors d'une réponse 401.

Le jeton est enregistré sous la clé définie dans `src/helpers/constant.ts`. Les rôles pris en charge sont `admin`, `CategoryManager` et `FootWorker`. Les routes sont vérifiées côté routeur; les contrôles frontend doivent toujours être complétés par les autorisations du serveur.

## Internationalisation

La langue par défaut est `fr-FR`, avec `en-GB` comme langue de secours. Les fichiers sont situés dans `src/locales/`.

## Déploiement

Exécuter:

```bash
npm run build
```

Déployer le dossier `dist/` sur un hébergeur compatible avec les applications Vue SPA.

Configurer les variables d'environnement:

- `VITE_API_BASE_URL`
- `VITE_SOCKET_URL`

Le fichier `public/_redirects` contient la règle SPA vers `index.html`, nécessaire pour les routes directes sur les hébergeurs Netlify ou compatibles.

## Documentation détaillée

La fiche technique complète est disponible dans `PROJECT_DOCUMENTATION.txt`.
