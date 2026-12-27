import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
    host: "localhost",
    user: "root",         // <-- Change to your MySQL username
    password: "Kishor@123", // <-- Change to your MySQL password
    database: "inventory_db",
});

interface Item {
    item_id?: number;
    supplier_name: string;
    item_name: string;
    stock_qty: number;
    unit_price: number;
    availability: string;
}

app.get("/", (_req, res) => {
    res.send("Inventory Management API is running!");
});

// Create a new item
app.post("/api/items", async (req, res) => {
    try {
        const item: Item = req.body;
        await pool.execute(
            "INSERT INTO items (supplier_name, item_name, stock_qty, unit_price, availability) VALUES (?, ?, ?, ?, ?)",
            [
                item.supplier_name,
                item.item_name,
                item.stock_qty ?? 0,
                item.unit_price,
                item.availability || "In Stock",
            ]
        );
        res.status(201).json({ msg: "Item added successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to add item" });
    }
});

// Get all items
app.get("/api/items", async (_req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM items");
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch items" });
    }
});

// Get a single item by ID
app.get("/api/items/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const [rows] = await pool.execute("SELECT * FROM items WHERE item_id = ?", [id]);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch item" });
    }
});

// Update all fields of an item
app.put("/api/items/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const item: Item = req.body;
        await pool.execute(
            "UPDATE items SET supplier_name = ?, item_name = ?, stock_qty = ?, unit_price = ?, availability = ? WHERE item_id = ?",
            [
                item.supplier_name,
                item.item_name,
                item.stock_qty,
                item.unit_price,
                item.availability,
                id,
            ]
        );
        res.json({ msg: "Item updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update item" });
    }
});

// Update only the availability status
app.patch("/api/items/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { availability } = req.body;
        await pool.execute("UPDATE items SET availability = ? WHERE item_id = ?", [
            availability,
            id,
        ]);
        res.json({ msg: "Availability updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update availability" });
    }
});

// Delete an item
app.delete("/api/items/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        await pool.execute("DELETE FROM items WHERE item_id = ?", [id]);
        res.json({ msg: "Item deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to delete item" });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});