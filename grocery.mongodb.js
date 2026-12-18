// Part B: MongoDB Queries (MT2 Lab Examination - Set I)
// Run in mongosh or MongoDB Compass / VS Code MongoDB Playground

// Setup: Select database and insert initial grocery store items
use("groceryDB");

db.items.insertMany([
  { id: 1, name: "Basmati Rice", category: "Grains", unit: "1 kg", price: 120, stock: 50 },
  { id: 2, name: "Toor Dal", category: "Pulses", unit: "1 kg", price: 160, stock: 0 },
  { id: 3, name: "Butter", category: "Dairy", unit: "100 g", price: 56, stock: 30 },
  { id: 4, name: "Milk", category: "Dairy", unit: "1 litre", price: 62, stock: 25 },
  { id: 5, name: "Wheat Flour", category: "Grains", unit: "5 kg", price: 240, stock: 0 },
  { id: 6, name: "Sugar", category: "Staples", unit: "1 kg", price: 48, stock: 35 }
]);

// Q5. New item
// Insert a new Dairy item: id 7, "Paneer", unit 200 g, price 85, stock 20. Then display all Dairy items.
db.items.insertOne({
  id: 7,
  name: "Paneer",
  category: "Dairy",
  unit: "200 g",
  price: 85,
  stock: 20
});

db.items.find({ category: "Dairy" });

// Q6. Price search
// Display only the name and price of items priced from 50 to 130, both included.
db.items.find(
  { price: { $gte: 50, $lte: 130 } },
  { _id: 0, name: 1, price: 1 }
);

// Q7. Available groceries
// List the Grains and Staples items that have at least one unit in stock, sorted by price from low to high.
db.items
  .find({
    category: { $in: ["Grains", "Staples"] },
    stock: { $gte: 1 }
  })
  .sort({ price: 1 });

// Q8. Price revision
// Increase the price of every Dairy item by 3. Then add the tag "fresh" to the item with id 4, without creating duplicate tags.
db.items.updateMany(
  { category: "Dairy" },
  { $inc: { price: 3 } }
);

db.items.updateOne(
  { id: 4 },
  { $addToSet: { tags: "fresh" } }
);

// Q9. End-of-day stock update
// Single bulkWrite() performing in order:
// 1. Insert id 8, 2. Reduce stock of id 1 by 5, 3. Upsert id 50 price 99, 4. Delete all items with zero stock.
db.items.bulkWrite([
  {
    insertOne: {
      document: {
        id: 8,
        name: "Cooking Oil",
        category: "Staples",
        unit: "1 litre",
        price: 145,
        stock: 15
      }
    }
  },
  {
    updateOne: {
      filter: { id: 1 },
      update: { $inc: { stock: -5 } }
    }
  },
  {
    updateOne: {
      filter: { id: 50 },
      update: { $set: { price: 99 } },
      upsert: true
    }
  },
  {
    deleteMany: {
      filter: { stock: 0 }
    }
  }
]);
