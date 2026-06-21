# Go4 Backend — Express.js Food Delivery API

REST API for a Flutter food delivery app built with **Express.js** and **MongoDB**.

## Quick Start

```bash
npm install
cp .env.example .env   # add your MongoDB URI
npm run seed           # optional sample data
npm run dev
```

Server: `http://localhost:8000`  
API base: `http://localhost:8000/api`  
Health: `http://localhost:8000/health`

## Frontend team — send these files

1. **`API_FRONTEND_REFERENCE.md`** — complete endpoint list, request bodies, auth header
2. **`Food-Delivery-API.postman_collection.json`** — import into Postman for live testing
3. **`Food-Delivery-API.postman_environment.json`** — Postman environment variables

## Postman

Import these files into Postman:

- `Food-Delivery-API.postman_collection.json`
- `Food-Delivery-API.postman_environment.json`

Regenerate collection files:

```bash
node scripts/generate-postman.js
```

**Test credentials (after seed):**

| Role     | Email              | Password     |
| -------- | ------------------ | ------------ |
| Customer | test@gmail.com     | Password123  |
| Rider    | rider@example.com  | password123  |

Set `product_id` in the Postman environment to a seeded product `_id` (printed by `npm run seed`).

## Scripts

```bash
npm start              # production
npm run dev            # development with nodemon
npm run seed           # seed database
node scripts/test-api.js   # run endpoint smoke tests
```

## API Overview

| Group    | Endpoints |
| -------- | --------- |
| Auth     | register, login, me, refresh, logout |
| Products | list, details, categories |
| Cart     | get, add/update/delete items |
| Orders   | create, list, details, cancel, status filters |
| Profile  | get, update, avatar upload |
| Favorites| list, add, remove |
| Location | save, update |
| Rider    | dashboard, available orders, accept/start/complete, location |

Protected routes require `Authorization: Bearer <token>`.

## Project Structure

```
src/
  config/       MongoDB connection
  controllers/  Route handlers
  middleware/   Auth & error handling
  models/       Data models
  routes/       Route definitions
  services/     Business logic
  utils/        JWT, passwords, responses
  index.js      App entry point
scripts/        seed, tests, postman generator
uploads/        Avatar uploads
```
