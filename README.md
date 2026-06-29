# Go4 Backend — Express.js Food Delivery API

REST API for a Flutter food delivery app built with **Express.js** and **MongoDB** (native driver).

## Quick Start

```bash
npm install
cp .env.example .env   # add your MongoDB URI and env vars
npm run seed            # optional sample data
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

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 8000) |
| `MONGODB_URI` | MongoDB connection string |
| `MONGODB_DATABASE` | Database name |
| `JWT_SECRET` | Secret for JWT signing |
| `BASE_URL` | Public base URL (for image URLs) |
| `RESEND_API_KEY` | Resend API key for emails |
| `RESEND_FROM` | Sender email for password resets |
| `FRONTEND_URL` | Frontend URL for reset links |
| `DEFAULT_IMAGE_URL` | Fallback image URL |
| `MAX_UPLOAD_SIZE` | Max upload size in bytes |

## API Overview

| Group       | Endpoints |
|-------------|-----------|
| Auth        | register, login, me, refresh, logout, forgot-password, reset-password |
| Products    | list, details, categories, special-offers |
| Restaurants | list, details, restaurant products |
| Cart        | get, add/update/delete items |
| Orders      | create, list, details, cancel, status filters (hydrated with product info) |
| Profile     | get, update, avatar upload |
| Favorites   | list, add, remove |
| Location    | save, update, current address |
| Rider       | dashboard, available orders, accept/start/complete, location |

Protected routes require `Authorization: Bearer <token>`.

## Response Envelope

All responses use the following wrapper:

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

Error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

## Order Response Shape

Orders are fully hydrated with product information:

```json
{
  "id": "...",
  "status": "pending",
  "totalPrice": 29.97,
  "deliveryAddress": "CMC",
  "pickupAddress": "Bole",
  "notes": "",
  "items": [
    {
      "productId": "...",
      "productName": "Classic Burger",
      "productImage": "https://...",
      "quantity": 2,
      "price": 8.99,
      "lineTotal": 17.98
    }
  ],
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z"
}
```

## Product Response Shape

```json
{
  "id": "...",
  "name": "Classic Burger",
  "description": "Juicy burger with cheese",
  "price": 8.99,
  "discountPrice": null,
  "image": "https://...",
  "isSpecialOffer": false,
  "restaurant_id": null,
  "category_id": "...",
  "rating": 4.5,
  "reviews_count": 120,
  "available": true
}
```

## Project Structure

```
src/
  config/       MongoDB connection + indexes
  controllers/  Route handlers
  middleware/   Auth & error handling
  models/       Data model classes
  routes/       Route definitions
  services/     Business logic
  utils/        JWT, passwords, responses, image helpers
  index.js      App entry point
scripts/        seed, tests, postman generator
static/images/  Static image assets + placeholder.png
uploads/        Avatar uploads
```
