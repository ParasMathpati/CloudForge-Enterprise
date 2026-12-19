const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const productRoutes = require("./routes/productRoutes");

app.get("/", (req, res) => {
    res.json({
        application: "ShopSphere",
        status: "running",
        message: "Welcome to CloudForge Enterprise"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({ status: "healthy" });
});

app.use("/api/products", productRoutes);

module.exports = app;
