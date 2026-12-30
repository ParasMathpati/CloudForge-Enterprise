const path = require('path');

// Load environment variables before validating configuration.
require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
  quiet: true,
});

// Validate required environment variables.
const validateEnv = require('./config/validateEnv');
validateEnv();

// Load application after environment validation.
const app = require('./app');
const pool = require('./config/database');

const PORT = Number(process.env.PORT) || 5001;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`TaskFlow API running on port ${PORT}`);
});

const shutdown = () => {
  console.log('Shutting down TaskFlow API...');

  server.close(async () => {
    try {
      await pool.end();
      console.log('Database connections closed.');
      process.exit(0);
    } catch (error) {
      console.error('Error during shutdown:', error.message);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
