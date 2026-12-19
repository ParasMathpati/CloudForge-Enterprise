const request = require("supertest");
const app = require("../src/app");

describe("ShopSphere API", () => {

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

    test("GET /api/products should return products", async () => {
        const response = await request(app).get("/api/products");

        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test("GET invalid product should return 404", async () => {
        const response = await request(app).get("/api/products/9999");

        expect(response.statusCode).toBe(404);
    });

});
