const request = require('supertest');
const { randomUUID } = require('crypto');
const app = require('../src/app');
const pool = require('../src/config/database');

describe('TaskFlow Authentication and Task API', () => {
  let userToken;
  let secondUserToken;
  let userId;
  let secondUserId;
  let taskId;

  const testEmail = `taskflow.test.${randomUUID()}@example.com`;
  const secondEmail = `taskflow.test.${randomUUID()}@example.com`;
  const testPassword = 'TestPassword@123';

  beforeAll(async () => {
    // Register the primary test user.
    const userResponse = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jest Test User',
        email: testEmail,
        password: testPassword,
      });

    expect(userResponse.statusCode).toBe(201);
    userId = userResponse.body.user.id;

    // Register a second user for authorization tests.
    const secondUserResponse = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jest Second User',
        email: secondEmail,
        password: testPassword,
      });

    expect(secondUserResponse.statusCode).toBe(201);
    secondUserId = secondUserResponse.body.user.id;

    // Log in both users.
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: testPassword,
      });

    expect(loginResponse.statusCode).toBe(200);
    userToken = loginResponse.body.token;

    const secondLoginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: secondEmail,
        password: testPassword,
      });

    expect(secondLoginResponse.statusCode).toBe(200);
    secondUserToken = secondLoginResponse.body.token;
  });

  afterAll(async () => {
    // Delete only the accounts created by this test suite.
    if (userId) {
      await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    }

    if (secondUserId) {
      await pool.query('DELETE FROM users WHERE id = $1', [secondUserId]);
    }

    await pool.end();
  });

  describe('Authentication', () => {
    test('should reject duplicate registration', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Jest Test User',
          email: testEmail,
          password: testPassword,
        });

      expect(response.statusCode).toBe(409);
    });

    test('should reject login with an incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: 'WrongPassword@123',
        });

      expect(response.statusCode).toBe(401);
    });

    test('should reject requests without an authentication token', async () => {
      const response = await request(app).get('/api/tasks');

      expect(response.statusCode).toBe(401);
    });
  });

  describe('Task management', () => {
    test('should create a task for the authenticated user', async () => {
      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Automated TaskFlow Test',
          description: 'Created by Jest integration tests',
          priority: 'high',
          due_date: '2027-01-15',
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.task.title).toBe('Automated TaskFlow Test');
      expect(response.body.task.user_id).toBe(userId);

      taskId = response.body.task.id;
    });

    test('should retrieve the authenticated user tasks', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.count).toBeGreaterThanOrEqual(1);
      expect(response.body.tasks.some(task => task.id === taskId)).toBe(true);
    });

    test('should retrieve a task by ID', async () => {
      const response = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.task.id).toBe(taskId);
    });

    test('should update only the supplied task fields', async () => {
      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          status: 'in_progress',
          priority: 'medium',
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.task.status).toBe('in_progress');
      expect(response.body.task.priority).toBe('medium');
      expect(response.body.task.description).toBe(
        'Created by Jest integration tests'
      );
    });

    test('should allow nullable fields to be cleared', async () => {
      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          description: null,
          due_date: null,
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.task.description).toBeNull();
      expect(response.body.task.due_date).toBeNull();
    });

    test('should prevent another user from accessing the task', async () => {
      const response = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${secondUserToken}`);

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('Task not found.');
    });

    test('should prevent another user from updating the task', async () => {
      const response = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({ title: 'Unauthorized update' });

      expect(response.statusCode).toBe(404);
    });

    test('should prevent another user from deleting the task', async () => {
      const response = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${secondUserToken}`);

      expect(response.statusCode).toBe(404);
    });

    test('should delete the task for its owner', async () => {
      const response = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(taskId);
    });

    test('should return 404 when retrieving a deleted task', async () => {
      const response = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.statusCode).toBe(404);
    });
  });
});
