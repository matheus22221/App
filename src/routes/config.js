const express = require('express');
const database = require('../database/init');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * Get configuration
 * GET /api/config
 */
router.get('/', async (req, res) => {
  try {
    const configs = await database.allQuery(
      'SELECT key, value FROM config ORDER BY key'
    );

    const config = {};
    configs.forEach(item => {
      config[item.key] = item.value;
    });

    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    logger.error('Error fetching configuration:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch configuration'
    });
  }
});

/**
 * Update configuration
 * PUT /api/config
 */
router.put('/', async (req, res) => {
  try {
    const updates = req.body;

    for (const [key, value] of Object.entries(updates)) {
      await database.runQuery(
        `INSERT OR REPLACE INTO config (key, value, updated_at)
         VALUES (?, ?, CURRENT_TIMESTAMP)`,
        [key, value]
      );
    }

    logger.info('Configuration updated', { keys: Object.keys(updates) });

    res.json({
      success: true,
      message: 'Configuration updated successfully'
    });
  } catch (error) {
    logger.error('Error updating configuration:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update configuration'
    });
  }
});

/**
 * Get specific configuration value
 * GET /api/config/:key
 */
router.get('/:key', async (req, res) => {
  try {
    const { key } = req.params;

    const config = await database.getQuery(
      'SELECT value FROM config WHERE key = ?',
      [key]
    );

    if (!config) {
      return res.status(404).json({
        success: false,
        error: 'Configuration key not found'
      });
    }

    res.json({
      success: true,
      data: {
        key,
        value: config.value
      }
    });
  } catch (error) {
    logger.error('Error fetching configuration value:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch configuration value'
    });
  }
});

/**
 * Update specific configuration value
 * PUT /api/config/:key
 */
router.put('/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    if (value === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Value is required'
      });
    }

    await database.runQuery(
      `INSERT OR REPLACE INTO config (key, value, updated_at)
       VALUES (?, ?, CURRENT_TIMESTAMP)`,
      [key, value]
    );

    logger.info('Configuration value updated', { key, value });

    res.json({
      success: true,
      message: 'Configuration value updated successfully'
    });
  } catch (error) {
    logger.error('Error updating configuration value:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update configuration value'
    });
  }
});

module.exports = router;
