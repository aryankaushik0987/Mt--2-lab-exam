# MT2-LABEXAM — Neighbourhood Grocery Store Application

Full Stack Development: Web Designing Workshop-3 (Semester 3) — MT2 Lab Examination (Set I).

## Tech Stack
- **Part A:** Node.js (ES Modules), Express.js (in-memory items array)
- **Part B:** MongoDB (`mongosh` / MongoDB Compass)

## Project Structure

```text
MT2-LABEXAM/
|-- package.json
|-- .gitignore
|-- README.md
|-- expressApp.js
|-- grocery.mongodb.js
|-- screenshots/
```

## Setup

```bash
npm install
```

## Part A: Express.js REST API

Start the server:

```bash
node expressApp.js
```

Expected console output:

```text
Express Server running at http://localhost:4000
```

### Endpoints

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Store welcome page in HTML | `200` |
| `GET` | `/timings` | Store name and opening hours in HTML | `200` |
| `GET` | `/items` | List all grocery items as JSON | `200` |
| `GET` | `/items/low-stock` | List items with `stock < 10` | `200` |
| `GET` | `/items/:id` | Get a single item by ID | `200`, `404` |
| `POST` | `/items` | Add a new item | `201`, `400`, `409` |
| `PUT` | `/items/:id` | Update item details (ID remains unchanged) | `200`, `400`, `404` |
| `DELETE` | `/items/:id` | Delete an item by ID | `200`, `404` |
| `*` | Unknown routes | Unknown route JSON error response | `404` |

### Sample `POST /items` Body

```json
{
  "id": 4,
  "name": "Mustard Oil",
  "category": "Staples",
  "unit": "1 litre",
  "price": 150,
  "stock": 20
}
```

### Error Handling Middleware
- **Unknown Routes:** Returns `404` with a JSON message for any undefined route.
- **Invalid JSON:** Returns `400` with a JSON message when the request body contains invalid JSON.
- **Server Errors:** Returns `500` with a JSON message for any other unexpected server error.

## Part B: MongoDB Queries

Start MongoDB and execute the setup and queries in `grocery.mongodb.js` in order (`Q5` through `Q9`) using `mongosh` or MongoDB Compass:

- **Setup:** Selects `groceryDB` and inserts 6 initial grocery items (`id: 1` to `6`).
- **Q5 (New item):** Inserts Dairy item `id: 7` (`"Paneer"`, `"200 g"`, price `85`, stock `20`) and displays all `Dairy` items.
- **Q6 (Price search):** Displays only `name` and `price` for items priced from `50` to `130` inclusive.
- **Q7 (Available groceries):** Lists `Grains` and `Staples` items with `stock >= 1`, sorted by `price` ascending.
- **Q8 (Price revision):** Increases `price` by `3` for all `Dairy` items and adds `"fresh"` to `tags` of item `id: 4` without duplicates (`$addToSet`).
- **Q9 (End-of-day stock update):** Runs a single `bulkWrite()` to insert `id: 8`, reduce `id: 1` stock by `5`, upsert `id: 50` with `price: 99`, and delete all items with `stock: 0`.

## Screenshots Checklist (`screenshots/`)

Before submitting, capture and save screenshots in `screenshots/` for:
1. Running server terminal output (`node expressApp.js`)
2. HTML pages (`http://localhost:4000/` and `http://localhost:4000/timings`) in a browser
3. Postman `GET`, `POST`, `PUT`, and `DELETE` requests
4. One error response (e.g., `400`, `404`, or `409`)
5. Output of each MongoDB query (`Q5`–`Q9`)
