# PokeSearch

A Pokédex app with a REST API backend and a plain HTML/CSS/JS frontend.

- **Backend** (`pokesearch_api`) — Express + Prisma + MySQL, runs on port 3000
- **Frontend** (`pokesearch_fe`) — pure HTML/CSS/JS, served on port 5173

---

## Prerequisites

- Node.js 18+
- MySQL running locally (default port 3306)

---

## 1. Database setup

Create the database in MySQL:

```sql
CREATE DATABASE pokesearch_mysql;
```

---

## 2. Backend setup

```bash
cd pokesearch_api
npm install
```

Create a `.env` file (or confirm the existing one):

```env
PORT=3000
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/pokesearch_mysql"
DATABASE_USER="USER"
DATABASE_PASSWORD="PASSWORD"
DATABASE_NAME="pokesearch_mysql"
DATABASE_HOST="localhost"
DATABASE_PORT=3306
CORS_ORIGIN="http://localhost:5173"
```

Run database migrations:

```bash
npx prisma migrate dev
```

Seed the database (optional):

```bash
npx prisma db seed
```

Start the API:

```bash
npm run dev       # development (watch mode)
# or
npm start         # production
```

API runs at [http://localhost:3000/api](http://localhost:3000/api).  
Swagger docs at [http://localhost:3000/api/docs](http://localhost:3000/api/docs).

---

## 3. Frontend setup

```bash
cd pokesearch_fe
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

> The frontend needs no build step — it is plain HTML/CSS/JS served by `npx serve`.

---

## API endpoints

### Pokémon

| Method   | Path                  | Description                     |
| -------- | --------------------- | ------------------------------- |
| `GET`    | `/api/pokemon`        | List all Pokémon (paginated)    |
| `GET`    | `/api/pokemon/search` | Search with filters (see below) |
| `GET`    | `/api/pokemon/:name`  | Get one Pokémon by name         |
| `POST`   | `/api/pokemon`        | Create a new Pokémon            |
| `PATCH`  | `/api/pokemon/:name`  | Update a Pokémon                |
| `DELETE` | `/api/pokemon/:name`  | Delete a Pokémon                |

**Search query params** (`GET /api/pokemon/search`):

| Param             | Type             | Description                          |
| ----------------- | ---------------- | ------------------------------------ |
| `name`            | string           | Partial name match                   |
| `category`        | string           | Partial category name match          |
| `categoryId`      | number           | Exact category ID                    |
| `isCustom`        | `true` / `false` | Filter by custom flag                |
| `minHeightMeters` | number           | Minimum height                       |
| `maxHeightMeters` | number           | Maximum height                       |
| `minWeightKg`     | number           | Minimum weight                       |
| `maxWeightKg`     | number           | Maximum weight                       |
| `page`            | number           | Page number (default 1)              |
| `pageSize`        | number           | Items per page (default 10, max 100) |

**POST /api/pokemon body**:

```json
{
  "name": "Flamora",
  "categoryId": 1,
  "baseExperience": 64,
  "heightMeters": 0.7,
  "weightKg": 6.9,
  "spriteUrl": "https://example.com/sprite.png",
  "hp": 45,
  "attack": 49,
  "defense": 49,
  "typesText": "Fire, Flying",
  "abilitiesText": "Blaze, Solar Power",
  "movesText": "Tackle, Flamethrower",
  "isCustom": true
}
```

### Categories

| Method | Path                  | Description                       |
| ------ | --------------------- | --------------------------------- |
| `GET`  | `/api/categories`     | List all categories (paginated)   |
| `GET`  | `/api/categories/:id` | Get one category with its Pokémon |

---

## Project structure

```
TPM_BE_MiniProject2_Kenji Luman_8/
├── pokesearch_api/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   ├── migrations/         # Migration history
│   │   └── seed.js             # Seed data
│   └── src/
│       ├── app.js              # Express app setup
│       ├── server.js           # Entry point
│       ├── config/             # Config and Swagger
│       ├── controllers/        # Route handlers
│       ├── middlewares/        # Validation middleware
│       ├── routes/             # Route definitions
│       ├── utils/              # Prisma client, helpers
│       └── validators/         # Zod schemas
├── pokesearch_fe/
│   ├── index.html              # Single-page app shell
│   ├── css/style.css           # All styles
│   └── src/
│       ├── app.js              # Boot, routing, event wiring
│       ├── data/state.js       # Shared state
│       ├── ui/
│       │   ├── renderHome.js   # Home grid, pagination
│       │   ├── renderDetail.js # Pokémon detail view
│       │   └── renderModal.js  # Add Pokémon modal
│       └── utils/
│           ├── api.js          # Fetch wrappers
│           └── helpers.js      # Formatting helpers
└──postman/pokesearch_api.postman_collection.json
```

---

## Tech stack

| Part            | Technology                     |
| --------------- | ------------------------------ |
| Backend runtime | Node.js + Express 5            |
| ORM             | Prisma 7                       |
| Database        | MySQL                          |
| Validation      | Zod                            |
| API docs        | Swagger UI                     |
| Frontend        | HTML / CSS / JS (no framework) |
