const { Pool } = require('pg');
const path = require('path');
const dotenv = require('dotenv');

// Load the local ShopSphere environment file.
// In Docker, database variables will be provided by the container environment.
dotenv.config({
  path: path.resolve(__dirname, '../../../.env'),
  quiet: true
});

const pool = new Pool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'shopuser',
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.DB_NAME || 'shopsphere',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error);
});

module.exports = pool;
