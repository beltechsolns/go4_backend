# Food Delivery App — Frontend API Reference

**Base URL:** `https://go4-backend.onrender.com` or `http://localhost:8000`
**Auth header (protected routes):** `Authorization: Bearer <JWT_TOKEN>`

All responses use this wrapper:

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

---

## Authentication

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/auth/register` | No |
| POST | `/auth/login` | No |
| POST | `/auth/refresh` | Yes |
| GET | `/auth/me` | Yes |
| POST | `/auth/logout` | Yes |
| POST | `/auth/forgot-password` | No |
| POST | `/auth/reset-password` | No |

**Register**
```json
{
  "name": "John Doe",
  "email": "john@gmail.com",
  "phone": "+251900000000",
  "password": "Password123",
  "role": "customer"
}
```
Use `"role": "rider"` for delivery riders.

**Login**
```json
{
  "email": "john@gmail.com",
  "password": "Password123"
}
```

**Forgot Password**
```json
{ "email": "john@gmail.com" }
```
Always returns 200 (no user enumeration).

**Reset Password**
```json
{ "token": "<token_from_email>", "password": "NewPassword123" }
```

---

## Products

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/products` | No |
| GET | `/products/{id}` | No |
| GET | `/categories` | No |
| GET | `/special-offers` | No |

Query params for products: `?page=1&limit=10&category_id=...&search=...`

**Product response shape:**
```json
{
  "id": "...",
  "name": "Classic Burger",
  "description": "Juicy burger with cheese",
  "price": 8.99,
  "discountPrice": null,
  "image": "https://go4-backend.onrender.com/static/images/placeholder.png",
  "isSpecialOffer": false,
  "restaurant_id": null,
  "category_id": "...",
  "rating": 4.5,
  "reviews_count": 120,
  "available": true
}
```

**Special Offers response (`data`):**
```json
{
  "products": [ { ... product shape ... } ],
  "pagination": { "total": 1, "page": 1, "limit": 20, "pages": 1 }
}
```

**Categories response (`data`):**
```json
{
  "categories": [
    {
      "id": "...",
      "name": "Burgers",
      "image": "https://go4-backend.onrender.com/files/...",
      "description": "Delicious burgers"
    }
  ],
  "count": 4
}
```

---

## Restaurants

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/restaurants` | No |
| GET | `/restaurants/{id}` | No |
| GET | `/restaurants/{id}/products` | No |

**Restaurant response:**
```json
{
  "id": "...",
  "name": "Burger House",
  "description": "Best burgers in town",
  "image": "https://...",
  "address": "123 Main St",
  "rating": 4.5,
  "reviews_count": 200
}
```

**Restaurant products returns paginated products scoped to that restaurant.**

---

## Favorites

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/favorites` | Yes |
| POST | `/favorites/{productId}` | Yes |
| DELETE | `/favorites/{productId}` | Yes |

Favorites returns products with the same product response shape as above.

---

## Cart

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/cart` | Yes |
| POST | `/cart/items` | Yes |
| PUT | `/cart/items/{itemId}` | Yes |
| DELETE | `/cart/items/{itemId}` | Yes |

**Add to cart**
```json
{ "product_id": "<mongodb_id>", "quantity": 2 }
```

**Update cart item**
```json
{ "quantity": 3 }
```

> `product_id` must be the MongoDB `_id` string from `/products`, not a numeric `1`.

Cart items include the full product object inside them.

---

## Orders (Customer)

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/orders` | Yes |
| GET | `/orders` | Yes |
| GET | `/orders/{id}` | Yes |
| PUT | `/orders/{id}/cancel` | Yes |
| GET | `/orders?status=pending` | Yes |
| GET | `/orders?status=delivered` | Yes |
| GET | `/orders?status=active` | Yes |
| GET | `/orders?status=cancelled` | Yes |

**Create order**
```json
{
  "pickup_address": "Bole",
  "delivery_address": "CMC",
  "product_id": "<mongodb_id>",
  "quantity": 2,
  "notes": "Handle carefully"
}
```
Omitting `product_id`/`quantity` will create an order from the user's cart.

**Order response (fully hydrated):**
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

---

## Profile

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/profile` | Yes |
| PUT | `/profile` | Yes |
| POST | `/profile/avatar` | Yes |

**Update profile**
```json
{
  "name": "John Doe",
  "phone": "+251911111111"
}
```

**Avatar upload:** `multipart/form-data`, field name **`avatar`** (file).

---

## Location / Address

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/location` | Yes |
| GET | `/address/current` | Yes |
| PUT | `/address/current` | Yes |

**Save location**
```json
{
  "latitude": 8.9806,
  "longitude": 38.7578
}
```

**Update current address**
```json
{
  "latitude": 8.9806,
  "longitude": 38.7578,
  "label": "Home",
  "address": "Bole, Addis Ababa"
}
```

---

## Notifications

| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/notifications` | Yes |
| PUT | `/notifications/{notificationId}/read` | Yes |

---

## Rider

| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| GET | `/rider/dashboard` | Yes | rider |
| GET | `/rider/earnings` | Yes | rider |
| PUT | `/rider/status` | Yes | rider |
| GET | `/rider/orders/available` | Yes | rider |
| GET | `/rider/orders/active` | Yes | rider |
| GET | `/rider/orders/completed` | Yes | rider |
| GET | `/rider/orders/{orderId}` | Yes | rider |
| PUT | `/rider/orders/{orderId}/accept` | Yes | rider |
| PUT | `/rider/orders/{orderId}/start` | Yes | rider |
| PUT | `/rider/orders/{orderId}/complete` | Yes | rider |
| POST | `/rider/location` | Yes | rider |

**Go online / offline**
```json
{ "is_online": true }
```

**Rider location**
```json
{
  "latitude": 8.9806,
  "longitude": 38.7578
}
```

**Dashboard response (`data`)**
```json
{
  "active_deliveries": 4,
  "completed_deliveries": 50,
  "earnings": 15000
}
```

**Earnings response (`data`)**
```json
{
  "today": 500,
  "this_week": 3500,
  "this_month": 12000,
  "total": 50000
}
```

---

## Test credentials (after `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Customer | `test@gmail.com` | `Password123` |
| Rider | `rider@example.com` | `password123` |

---

## Postman files for QA

- `Food-Delivery-API.postman_collection.json`
- `Food-Delivery-API.postman_environment.json`

Run automated tests: `npm run test:api`
