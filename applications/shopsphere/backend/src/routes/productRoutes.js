const express = require("express");
const router = express.Router();

let products = [
    {
        id: 1,
        name: "Laptop",
        price: 55000,
        category: "Electronics"
    },
    {
        id: 2,
        name: "Headphones",
        price: 2500,
        category: "Electronics"
    },
    {
        id: 3,
        name: "Keyboard",
        price: 1500,
        category: "Accessories"
    }
];

// Get all products
router.get("/", (req, res) => {
    res.json(products);
});

// Get product by ID
router.get("/:id", (req, res) => {
    const product = products.find(
        p => p.id === Number(req.params.id)
    );

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
});

// Add product
router.post("/", (req, res) => {
    const { name, price, category } = req.body;

    if (!name || typeof price !== "number" || price <= 0 || !category) {
        return res.status(400).json({
            error: "Valid name, positive numeric price and category are required"
        });
    }

    const product = {
        id: products.length
            ? Math.max(...products.map(p => p.id)) + 1
            : 1,
        name,
        price,
        category
    };

    products.push(product);

    res.status(201).json(product);
});

// Update product
router.put("/:id", (req, res) => {
    const product = products.find(
        p => p.id === Number(req.params.id)
    );

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    const { name, price, category } = req.body;

    if (price !== undefined && (typeof price !== "number" || price <= 0)) {
        return res.status(400).json({ error: "Price must be a positive number" });
    }

    Object.assign(product, { name, price, category });

    res.json(product);
});

// Delete product
router.delete("/:id", (req, res) => {
    const index = products.findIndex(
        p => p.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({ error: "Product not found" });
    }

    const deleted = products.splice(index, 1);

    res.json({
        message: "Product deleted",
        product: deleted[0]
    });
});

module.exports = router;
