import express from "express";

const app = express();
const PORT = 4000;
const STORE_NAME = "GreenBasket Neighbourhood Grocery";

// In-memory grocery inventory (starts with 3 items)
const items = [
  {
    id: 1,
    name: "Basmati Rice",
    category: "Grains",
    unit: "1 kg",
    price: 120,
    stock: 50,
  },
  {
    id: 2,
    name: "Toor Dal",
    category: "Pulses",
    unit: "1 kg",
    price: 160,
    stock: 5,
  },
  {
    id: 3,
    name: "Butter",
    category: "Dairy",
    unit: "100 g",
    price: 56,
    stock: 30,
  },
];

// Parse incoming JSON payloads
app.use(express.json());

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isPositiveNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isNonNegativeNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function findItemById(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id)) {
    return null;
  }
  return items.find((item) => item.id === id) ?? null;
}

// Q1. HTML responses
app.get("/", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>${STORE_NAME}</title>
      </head>
      <body>
        <h1>Welcome to ${STORE_NAME}</h1>
        <p>Your neighbourhood grocery store for fresh staples, grains, pulses, and dairy.</p>
        <p>Check our <a href="/timings">opening hours</a> or browse <a href="/items">available items</a>.</p>
      </body>
    </html>
  `);
});

app.get("/timings", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Store Timings - ${STORE_NAME}</title>
      </head>
      <body>
        <h1>${STORE_NAME}</h1>
        <p><strong>Opening Hours:</strong></p>
        <ul>
          <li>Monday - Saturday: 7:00 AM - 10:00 PM</li>
          <li>Sunday: 8:00 AM - 9:00 PM</li>
        </ul>
      </body>
    </html>
  `);
});

// Q2. JSON responses
app.get("/items", (req, res) => {
  return res.status(200).json(items);
});

// Defined before /items/:id so "low-stock" is not treated as an :id parameter
app.get("/items/low-stock", (req, res) => {
  const lowStockItems = items.filter((item) => item.stock < 10);
  return res.status(200).json(lowStockItems);
});

app.get("/items/:id", (req, res) => {
  const item = findItemById(req.params.id);
  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }

  return res.status(200).json(item);
});

// Q3. Add, update and delete items
app.post("/items", (req, res) => {
  const { id, name, category, unit, price, stock } = req.body ?? {};

  if (
    typeof id !== "number" ||
    !Number.isInteger(id) ||
    !isNonEmptyString(name) ||
    !isNonEmptyString(category) ||
    !isNonEmptyString(unit) ||
    !isPositiveNumber(price) ||
    !isNonNegativeNumber(stock)
  ) {
    return res.status(400).json({
      message:
        "Invalid item data. Ensure integer id, non-empty name, category, unit, positive price, and non-negative stock are provided.",
    });
  }

  const exists = items.some((item) => item.id === id);
  if (exists) {
    return res.status(409).json({
      message: `Item with id ${id} already exists`,
    });
  }

  const newItem = {
    id,
    name: name.trim(),
    category: category.trim(),
    unit: unit.trim(),
    price,
    stock,
  };

  items.push(newItem);

  return res.status(201).json({
    message: "Item added successfully",
    item: newItem,
  });
});

app.put("/items/:id", (req, res) => {
  const item = findItemById(req.params.id);
  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }

  const { name, category, unit, price, stock } = req.body ?? {};

  if (name !== undefined && !isNonEmptyString(name)) {
    return res.status(400).json({ message: "Name must be a non-empty string" });
  }
  if (category !== undefined && !isNonEmptyString(category)) {
    return res.status(400).json({ message: "Category must be a non-empty string" });
  }
  if (unit !== undefined && !isNonEmptyString(unit)) {
    return res.status(400).json({ message: "Unit must be a non-empty string" });
  }
  if (price !== undefined && !isPositiveNumber(price)) {
    return res.status(400).json({ message: "Price must be a positive number" });
  }
  if (stock !== undefined && !isNonNegativeNumber(stock)) {
    return res.status(400).json({ message: "Stock must be a non-negative number" });
  }

  if (name !== undefined) item.name = name.trim();
  if (category !== undefined) item.category = category.trim();
  if (unit !== undefined) item.unit = unit.trim();
  if (price !== undefined) item.price = price;
  if (stock !== undefined) item.stock = stock;

  return res.status(200).json({
    message: "Item updated successfully",
    item,
  });
});

app.delete("/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = Number.isInteger(id)
    ? items.findIndex((item) => item.id === id)
    : -1;

  if (index === -1) {
    return res.status(404).json({ message: "Item not found" });
  }

  const [deletedItem] = items.splice(index, 1);

  return res.status(200).json({
    message: "Item deleted successfully",
    item: deletedItem,
  });
});

// Q4. Unknown route handler (404)
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Q4. Error-handling middleware (400 for invalid JSON, 500 for other errors)
app.use((err, req, res, next) => {
  if (
    err?.type === "entity.parse.failed" ||
    (err instanceof SyntaxError && err.status === 400 && "body" in err)
  ) {
    return res.status(400).json({
      message: "Invalid JSON in request body",
    });
  }

  console.error("Server error:", err);
  return res.status(500).json({
    message: "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
