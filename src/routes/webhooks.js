const express = require('express');
const crypto = require('crypto');
const purchaseProcessor = require('../services/purchaseProcessor');
const whopService = require('../services/whopService');
const database = require('../database/init');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * Whop webhook endpoint
 * POST /api/webhooks/whop
 */
router.post('/whop', async (req, res) => {
  try {
    const signature = req.headers['whop-signature'];
    const webhookSecret = process.env.WHOP_WEBHOOK_SECRET;

    // Verify webhook signature
    if (webhookSecret && signature) {
      const rawBody = JSON.stringify(req.body);
      const isValid = whopService.verifyWebhookSignature(rawBody, signature, webhookSecret);

      if (!isValid) {
        logger.warn('Invalid webhook signature received');
        return res.status(401).json({ error: 'Invalid signature' });
      }
    }

    // Log webhook received
    await database.runQuery(
      `INSERT INTO webhook_logs (source, event_type, payload, processed)
       VALUES (?, ?, ?, ?)`,
      ['whop', req.body.type || 'unknown', JSON.stringify(req.body), 0]
    );

    logger.logWebhook('whop', req.body.type, req.body);

    // Process different webhook events
    switch (req.body.type) {
      case 'purchase.approved':
        await handlePurchaseApproved(req.body);
        break;

      case 'purchase.cancelled':
        await handlePurchaseCancelled(req.body);
        break;

      case 'purchase.refunded':
        await handlePurchaseRefunded(req.body);
        break;

      default:
        logger.info('Unhandled webhook event type:', req.body.type);
    }

    // Mark webhook as processed
    await database.runQuery(
      'UPDATE webhook_logs SET processed = 1 WHERE source = ? AND event_type = ? ORDER BY created_at DESC LIMIT 1',
      ['whop', req.body.type || 'unknown']
    );

    res.json({ success: true, message: 'Webhook processed successfully' });
  } catch (error) {
    logger.error('Webhook processing error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Handle purchase approved webhook
 * @param {Object} webhookData - Webhook payload
 */
async function handlePurchaseApproved(webhookData) {
  try {
    logger.info('Processing purchase approved webhook', {
      purchaseId: webhookData.purchase_id,
      userId: webhookData.user_id,
      productId: webhookData.product_id
    });

    const result = await purchaseProcessor.processPurchase(webhookData);

    if (result.success) {
      logger.info('Purchase processed successfully', {
        purchaseId: webhookData.purchase_id
      });
    } else {
      logger.error('Purchase processing failed', {
        purchaseId: webhookData.purchase_id,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Error handling purchase approved:', error);
  }
}

/**
 * Handle purchase cancelled webhook
 * @param {Object} webhookData - Webhook payload
 */
async function handlePurchaseCancelled(webhookData) {
  try {
    logger.info('Processing purchase cancelled webhook', {
      purchaseId: webhookData.purchase_id,
      userId: webhookData.user_id,
      productId: webhookData.product_id
    });

    // Here you would implement logic to revoke access
    // For example, remove Discord roles, revoke Notion access, etc.

    logger.info('Purchase cancellation processed', {
      purchaseId: webhookData.purchase_id
    });
  } catch (error) {
    logger.error('Error handling purchase cancelled:', error);
  }
}

/**
 * Handle purchase refunded webhook
 * @param {Object} webhookData - Webhook payload
 */
async function handlePurchaseRefunded(webhookData) {
  try {
    logger.info('Processing purchase refunded webhook', {
      purchaseId: webhookData.purchase_id,
      userId: webhookData.user_id,
      productId: webhookData.product_id
    });

    // Here you would implement logic to revoke access
    // Similar to cancellation but might have different business logic

    logger.info('Purchase refund processed', {
      purchaseId: webhookData.purchase_id
    });
  } catch (error) {
    logger.error('Error handling purchase refunded:', error);
  }
}

/**
 * Test webhook endpoint
 * GET /api/webhooks/test
 */
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Webhook endpoint is working',
    timestamp: new Date().toISOString()
  });
});

/**
 * Get webhook logs
 * GET /api/webhooks/logs
 */
router.get('/logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const logs = await database.allQuery(
      `SELECT * FROM webhook_logs
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    logger.error('Error fetching webhook logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch webhook logs'
    });
  }
});

module.exports = router;
