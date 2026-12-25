
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db/connection");

describe("ShopSphere API Integration Tests", () => {
    let createdProductId;

    beforeAll(async () => {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS products (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
                category VARCHAR(100) NOT NULL,
description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await pool.query("TRUNCATE TABLE products RESTART IDENTITY");
    });

    afterAll(async () => {
        await pool.end();
    });

    test("GET / should return application status", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
        expect(response.body.application).toBe("ShopSphere");
    });

    test("GET /health should return healthy", async () => {
        const response = await request(app).get("/health");

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe("healthy");
    });

    test("GET /api/products should initially return an empty array", async () => {
        const response = await request(app).get("/api/products");

        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual([]);
    });

    test("POST /api/products should create a product", async () => {
        const response = await request(app)
            .post("/api/products")
            .send({
                name: "Test Laptop",
                price: 55000,
                category: "Electronics"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.name).toBe("Test Laptop");
        expect(response.body.price).toBe(55000);

        createdProductId = response.body.id;
    });

    test("GET /api/products should return database products", async () => {
        const response = await request(app).get("/api/products");

        expect(response.statusCode).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].name).toBe("Test Laptop");
    });

    test("GET /api/products/:id should return one product", async () => {
        const response = await request(app)
            .get(`/api/products/${createdProductId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.id).toBe(createdProductId);
    });

    test("PUT /api/products/:id should update a product", async () => {
        const response = await request(app)
            .put(`/api/products/${createdProductId}`)
            .send({ price: 60000 });

        expect(response.statusCode).toBe(200);
        expect(response.body.price).toBe(60000);
    });

    test("DELETE /api/products/:id should delete a product", async () => {
        const response = await request(app)
            .delete(`/api/products/${createdProductId}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe("Product deleted");
    });

    test("GET deleted product should return 404", async () => {
        const response = await request(app)
            .get(`/api/products/${createdProductId}`);

        expect(response.statusCode).toBe(404);
    });

    test("POST should reject invalid product data", async () => {
        const response = await request(app)
            .post("/api/products")
            .send({
                name: "Invalid Product",
                price: -100,
                category: "Electronics"
            });

        expect(response.statusCode).toBe(400);
    });
test("POST should reject invalid product description", async () => {
    const response = await request(app)
        .post("/api/products")
        .send({
            name: "Test Product",
            price: 1000,
            category: "Electronics",
            description: 123
        });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
        "Valid name, positive numeric price and category are required"
    );
});
test("PUT should reject invalid product description", async () => {
    const response = await request(app)
        .put(`/api/products/${createdProductId}`)
        .send({
            description: 123
        });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
        "Description must be a string or null"
    );
});
});
