// Load Express, file system, and path modules and create the app
const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();

// Set the port number and path to the items data file
const PORT = 3000;
const DATA_FILE = path.join(__dirname, "data", "items.json");

// Sample items returned if data/items.json cannot be read
const DEFAULT_ITEMS = [
  { id: 1, name: "Milk", quantity: 2, price: 280, bought: false },
  { id: 2, name: "Eggs", quantity: 1, price: 450, bought: false },
  { id: 3, name: "Bread", quantity: 1, price: 180, bought: false },
];

// Serve static files from the public folder and parse JSON request bodies
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Read items from data/items.json, or fall back to the 3 sample items
function readItems() {
  try {
    const fileText = fs.readFileSync(DATA_FILE, "utf-8");
    const items = JSON.parse(fileText);
    if (Array.isArray(items)) {
      return items;
    }
  } catch {
    // Return sample items if the file is missing or unreadable
  }
  return DEFAULT_ITEMS.map((item) => ({ ...item }));
}

// Try to save items to data/items.json and return false if writing fails
function saveItems(items) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
    return true;
  } catch {
    return false;
  }
}

// Read data/items.json and send the shopping list items as JSON
app.get("/api/items", (req, res) => {
  res.json(readItems());
});

// Return the item count, bought count, and grand total as JSON
app.get("/api/summary", (req, res) => {
  const items = readItems();
  const count = items.length;
  const bought = items.filter((item) => item.bought).length;
  const grandTotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

  res.json({ count, bought, grandTotal });
});

// Add a new item and save the updated list to data/items.json
app.post("/api/items", (req, res) => {
  const { name, quantity, price } = req.body || {};
  const cleanName = typeof name === "string" ? name.trim() : "";
  const qty = Number(quantity);
  const itemPrice = Number(price);

  if (!cleanName || !Number.isFinite(qty) || qty < 1 || !Number.isFinite(itemPrice) || itemPrice < 0) {
    return res.status(400).json({ error: "Invalid item data" });
  }

  const items = readItems();
  const nextId = items.reduce((max, item) => Math.max(max, item.id || 0), 0) + 1;
  const newItem = {
    id: nextId,
    name: cleanName,
    quantity: qty,
    price: itemPrice,
    bought: false,
  };

  items.push(newItem);
  // Return a clear error instead of crashing if the file cannot be written
  if (!saveItems(items)) {
    return res.status(500).json({ error: "Cannot save item: storage is read-only on this server." });
  }
  res.status(201).json(newItem);
});

// Mark an item as bought or not bought and save to data/items.json
app.patch("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const items = readItems();
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return res.status(404).json({ error: "Item not found" });
  }

  item.bought = req.body && typeof req.body.bought === "boolean" ? req.body.bought : !item.bought;
  // Return a clear error instead of crashing if the file cannot be written
  if (!saveItems(items)) {
    return res.status(500).json({ error: "Cannot update item: storage is read-only on this server." });
  }
  res.json(item);
});

// Delete an item by id and save the updated list to data/items.json
app.delete("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const items = readItems();
  const updatedItems = items.filter((entry) => entry.id !== id);

  if (updatedItems.length === items.length) {
    return res.status(404).json({ error: "Item not found" });
  }

  // Return a clear error instead of crashing if the file cannot be written
  if (!saveItems(updatedItems)) {
    return res.status(500).json({ error: "Cannot delete item: storage is read-only on this server." });
  }
  res.json({ deleted: id });
});

// Start the server and print its link
app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
