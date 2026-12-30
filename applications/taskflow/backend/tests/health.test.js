const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/database');

describe('TaskFlow Health API', () => {
  afterAll(async () => {
    await pool.end();
  });

  test('GET /health should return healthy when database is connected', async () => {
    const response = await request(app).get('/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('healthy');
    expect(response.body.application).toBe('TaskFlow');
    expect(response.body.database).toBe('connected');
    expect(response.body.timestamp).toBeDefined();
  });
});
