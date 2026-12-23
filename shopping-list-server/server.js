// Load Express, file system, path, and the Supabase client library
const express = require("express");
const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");
const app = express();

// Set the local port and load environment variables from .env when present
const PORT = 3000;
const ENV_FILE = path.join(__dirname, ".env");
if (fs.existsSync(ENV_FILE)) {
  process.loadEnvFile(ENV_FILE);
}

// Create a server-only Supabase client so the secret key never reaches the browser
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

// Serve static files from the public folder and parse JSON request bodies
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Read all shopping list items from the Supabase items table
app.get("/api/items", async (req, res) => {
  const { data, error } = await supabase
    .from("items")
    .select("id, name, quantity, price, bought")
    .order("id", { ascending: true });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
});

// Return the item count, bought count, and grand total from Supabase
app.get("/api/summary", async (req, res) => {
  const { data: items, error } = await supabase
    .from("items")
    .select("quantity, price, bought");

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  const count = items.length;
  const bought = items.filter((item) => item.bought).length;
  const grandTotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

  res.json({ count, bought, grandTotal });
});

// Add a new item and save it in the Supabase items table
app.post("/api/items", async (req, res) => {
  const { name, quantity, price } = req.body || {};
  const cleanName = typeof name === "string" ? name.trim() : "";
  const qty = Number(quantity);
  const itemPrice = Number(price);

  if (!cleanName || !Number.isInteger(qty) || qty < 1 || !Number.isFinite(itemPrice) || itemPrice < 0) {
    return res.status(400).json({ error: "Invalid item data" });
  }

  const { data: newItem, error } = await supabase
    .from("items")
    .insert({
      name: cleanName,
      quantity: qty,
      price: itemPrice,
      bought: false,
    })
    .select("id, name, quantity, price, bought")
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.status(201).json(newItem);
});

// Mark an item as bought or not bought in the Supabase items table
app.patch("/api/items/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Item not found" });
  }

  const { data: existing, error: findError } = await supabase
    .from("items")
    .select("id, bought")
    .eq("id", id)
    .maybeSingle();

  if (findError) {
    return res.status(500).json({ error: findError.message });
  }
  if (!existing) {
    return res.status(404).json({ error: "Item not found" });
  }

  const nextBought =
    req.body && typeof req.body.bought === "boolean" ? req.body.bought : !existing.bought;

  const { data: updatedItem, error: updateError } = await supabase
    .from("items")
    .update({ bought: nextBought })
    .eq("id", id)
    .select("id, name, quantity, price, bought")
    .single();

  if (updateError) {
    return res.status(500).json({ error: updateError.message });
  }

  res.json(updatedItem);
});

// Delete an item by id from the Supabase items table
app.delete("/api/items/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Item not found" });
  }

  const { data: deletedRows, error } = await supabase
    .from("items")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  if (!deletedRows || deletedRows.length === 0) {
    return res.status(404).json({ error: "Item not found" });
  }

  res.json({ deleted: id });
});

// Start the server and print its link
app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
