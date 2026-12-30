const express = require('express');
const pool = require('../config/database');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    await pool.query('SELECT 1');

    res.status(200).json({
      status: 'healthy',
      application: 'TaskFlow',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Health check failed:', error.message);

    res.status(503).json({
      status: 'unhealthy',
      application: 'TaskFlow',
      database: 'disconnected',
    });
  }
});

module.exports = router;
