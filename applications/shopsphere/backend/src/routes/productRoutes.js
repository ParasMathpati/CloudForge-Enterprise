
const express = require("express");
const router = express.Router();
const pool = require("../db/connection");

// Keep the API response format consistent.
const formatProduct = (row) => ({
    id: row.id,
    name: row.name,
    price: Number(row.price),
    category: row.category,
    description: row.description
});

// Get all products
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, name, price, category, description FROM products ORDER BY id"
        );

        res.json(result.rows.map(formatProduct));
    } catch (error) {
        console.error("Get products error:", error);
        res.status(500).json({ error: "Failed to retrieve products" });
    }
});

// Get product by ID
router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        const result = await pool.query(
            "SELECT id, name, price, category, description FROM products WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.json(formatProduct(result.rows[0]));
    } catch (error) {
        console.error("Get product error:", error);
        res.status(500).json({ error: "Failed to retrieve product" });
    }
});

// Add product
router.post("/", async (req, res) => {
    try {
        const { name, price, category, description } = req.body;

if (
    typeof name !== "string" || !name.trim() ||
    typeof price !== "number" || !Number.isFinite(price) || price <= 0 ||
    typeof category !== "string" || !category.trim() ||
    (description !== undefined &&
        description !== null &&
        typeof description !== "string")
) {
            return res.status(400).json({
                error: "Valid name, positive numeric price and category are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO products (name, price, category, description)
 VALUES ($1, $2, $3, $4)
 RETURNING id, name, price, category, description`,
[name.trim(), price, category.trim(), description || null]
        );

        res.status(201).json(formatProduct(result.rows[0]));
    } catch (error) {
        console.error("Create product error:", error);
        res.status(500).json({ error: "Failed to create product" });
    }
});

// Update product
router.put("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        const { name, price, category, description } = req.body;

        if (name !== undefined && (typeof name !== "string" || !name.trim())) {
            return res.status(400).json({ error: "Name must be a non-empty string" });
        }

        if (
            price !== undefined &&
            (typeof price !== "number" || !Number.isFinite(price) || price <= 0)
        ) {
            return res.status(400).json({ error: "Price must be a positive number" });
}

        if (category !== undefined && (typeof category !== "string" || !category.trim())) {
            return res.status(400).json({ error: "Category must be a non-empty string" });
        }

if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
) {
    return res.status(400).json({
        error: "Description must be a string or null"
    });
}
        if (
    name === undefined &&
    price === undefined &&
    category === undefined &&
    description === undefined
) {
    return res.status(400).json({ error: "At least one field is required to update" });
}

        const result = await pool.query(
            `UPDATE products
 SET name = COALESCE($1, name),
     price = COALESCE($2, price),
     category = COALESCE($3, category),
     description = COALESCE($4, description),
     updated_at = CURRENT_TIMESTAMP
 WHERE id = $5
 RETURNING id, name, price, category, description`,
[
    name === undefined ? null : name.trim(),
    price === undefined ? null : price,
    category === undefined ? null : category.trim(),
    description === undefined ? null : description,
    id
]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.json(formatProduct(result.rows[0]));
    } catch (error) {
        console.error("Update product error:", error);
        res.status(500).json({ error: "Failed to update product" });
    }
});

// Delete product
router.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        const result = await pool.query(
            `DELETE FROM products
 WHERE id = $1
 RETURNING id, name, price, category, description`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.json({
            message: "Product deleted",
            product: formatProduct(result.rows[0])
        });
    } catch (error) {
        console.error("Delete product error:", error);
        res.status(500).json({ error: "Failed to delete product" });
    }
});

module.exports = router;
