const express = require('express');
const database = require('../database/init');
const discordService = require('../services/discordService');
const notionService = require('../services/notionService');
const googleDriveService = require('../services/googleDriveService');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * Get dashboard data
 * GET /api/admin/dashboard
 */
router.get('/dashboard', async (req, res) => {
  try {
    // Get recent purchases
    const recentPurchases = await database.allQuery(
      `SELECT * FROM purchase_logs
       ORDER BY processed_at DESC
       LIMIT 10`
    );

    // Get integration status
    const discordStatus = await discordService.testConnection();
    const notionStatus = await notionService.testConnection();
    const googleDriveStatus = await googleDriveService.testConnection();

    // Get statistics
    const stats = await database.getQuery(`
      SELECT
        COUNT(*) as total_purchases,
        COUNT(CASE WHEN status = 'processed' THEN 1 END) as processed_purchases,
        COUNT(CASE WHEN status = 'error' THEN 1 END) as failed_purchases
      FROM purchase_logs
    `);

    res.json({
      success: true,
      data: {
        stats,
        recentPurchases,
        integrations: {
          discord: discordStatus,
          notion: notionStatus,
          googleDrive: googleDriveStatus
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching dashboard data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard data'
    });
  }
});

/**
 * Get product mappings
 * GET /api/admin/product-mappings
 */
router.get('/product-mappings', async (req, res) => {
  try {
    const mappings = await database.allQuery(
      'SELECT * FROM product_mappings ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      data: mappings
    });
  } catch (error) {
    logger.error('Error fetching product mappings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch product mappings'
    });
  }
});

/**
 * Create or update product mapping
 * POST /api/admin/product-mappings
 */
router.post('/product-mappings', async (req, res) => {
  try {
    const {
      whop_product_id,
      product_name,
      discord_role_id,
      notion_page_id,
      google_drive_folder_id,
      welcome_message
    } = req.body;

    // Validate required fields
    if (!whop_product_id || !product_name) {
      return res.status(400).json({
        success: false,
        error: 'whop_product_id and product_name are required'
      });
    }

    // Check if mapping already exists
    const existing = await database.getQuery(
      'SELECT id FROM product_mappings WHERE whop_product_id = ?',
      [whop_product_id]
    );

    if (existing) {
      // Update existing mapping
      await database.runQuery(
        `UPDATE product_mappings SET
         product_name = ?, discord_role_id = ?, notion_page_id = ?,
         google_drive_folder_id = ?, welcome_message = ?, updated_at = CURRENT_TIMESTAMP
         WHERE whop_product_id = ?`,
        [
          product_name, discord_role_id, notion_page_id,
          google_drive_folder_id, welcome_message, whop_product_id
        ]
      );
    } else {
      // Create new mapping
      await database.runQuery(
        `INSERT INTO product_mappings
         (whop_product_id, product_name, discord_role_id, notion_page_id,
          google_drive_folder_id, welcome_message)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          whop_product_id, product_name, discord_role_id, notion_page_id,
          google_drive_folder_id, welcome_message
        ]
      );
    }

    res.json({
      success: true,
      message: 'Product mapping saved successfully'
    });
  } catch (error) {
    logger.error('Error saving product mapping:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save product mapping'
    });
  }
});

/**
 * Delete product mapping
 * DELETE /api/admin/product-mappings/:id
 */
router.delete('/product-mappings/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await database.runQuery(
      'DELETE FROM product_mappings WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Product mapping deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting product mapping:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete product mapping'
    });
  }
});

/**
 * Get Discord roles
 * GET /api/admin/discord/roles
 */
router.get('/discord/roles', async (req, res) => {
  try {
    const result = await discordService.getGuildRoles();
    res.json(result);
  } catch (error) {
    logger.error('Error fetching Discord roles:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch Discord roles'
    });
  }
});

/**
 * Test Discord connection
 * GET /api/admin/discord/test
 */
router.get('/discord/test', async (req, res) => {
  try {
    const result = await discordService.testConnection();
    res.json(result);
  } catch (error) {
    logger.error('Error testing Discord connection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to test Discord connection'
    });
  }
});

/**
 * Test Notion connection
 * GET /api/admin/notion/test
 */
router.get('/notion/test', async (req, res) => {
  try {
    const result = await notionService.testConnection();
    res.json(result);
  } catch (error) {
    logger.error('Error testing Notion connection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to test Notion connection'
    });
  }
});

/**
 * Test Google Drive connection
 * GET /api/admin/google-drive/test
 */
router.get('/google-drive/test', async (req, res) => {
  try {
    const result = await googleDriveService.testConnection();
    res.json(result);
  } catch (error) {
    logger.error('Error testing Google Drive connection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to test Google Drive connection'
    });
  }
});

/**
 * Get purchase logs
 * GET /api/admin/purchase-logs
 */
router.get('/purchase-logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;
    const status = req.query.status;

    let query = 'SELECT * FROM purchase_logs';
    let params = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY processed_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const logs = await database.allQuery(query, params);

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    logger.error('Error fetching purchase logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch purchase logs'
    });
  }
});

/**
 * Get integration logs
 * GET /api/admin/integration-logs
 */
router.get('/integration-logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;
    const service = req.query.service;

    let query = 'SELECT * FROM integration_logs';
    let params = [];

    if (service) {
      query += ' WHERE service = ?';
      params.push(service);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const logs = await database.allQuery(query, params);

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    logger.error('Error fetching integration logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch integration logs'
    });
  }
});

module.exports = router;
