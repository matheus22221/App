const whopService = require('./whopService');
const discordService = require('./discordService');
const notionService = require('./notionService');
const googleDriveService = require('./googleDriveService');
const database = require('../database/init');
const logger = require('../utils/logger');

class PurchaseProcessor {
  constructor() {
    this.isProcessing = false;
  }

  /**
   * Process a purchase webhook
   * @param {Object} webhookData - Webhook payload
   * @returns {Promise<Object>} - Processing result
   */
  async processPurchase(webhookData) {
    if (this.isProcessing) {
      logger.warn('Purchase processor is busy, queuing request');
      return {
        success: false,
        error: 'Processor is busy, please try again later'
      };
    }

    this.isProcessing = true;

    try {
      logger.info('Starting purchase processing', {
        purchaseId: webhookData.purchase_id,
        userId: webhookData.user_id,
        productId: webhookData.product_id
      });

      // Validate purchase with Whop
      const validationResult = await whopService.validatePurchase(webhookData);
      if (!validationResult.success) {
        await this.logPurchaseError(webhookData, 'validation', validationResult.error);
        return validationResult;
      }

      const purchaseData = validationResult.data;

      // Get product mapping from database
      const mapping = await this.getProductMapping(purchaseData.productId);
      if (!mapping) {
        await this.logPurchaseError(webhookData, 'mapping', 'Product mapping not found');
        return {
          success: false,
          error: 'Product mapping not configured'
        };
      }

      // Process integrations
      const results = await this.processIntegrations(purchaseData, mapping);

      // Log purchase processing
      await this.logPurchaseProcessing(purchaseData, results);

      // Send welcome message
      await this.sendWelcomeMessage(purchaseData, mapping);

      logger.info('Purchase processing completed successfully', {
        purchaseId: purchaseData.purchaseId,
        results
      });

      return {
        success: true,
        data: {
          purchaseId: purchaseData.purchaseId,
          results
        }
      };
    } catch (error) {
      logger.error('Error processing purchase:', error);
      await this.logPurchaseError(webhookData, 'processing', error.message);
      return {
        success: false,
        error: error.message
      };
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Get product mapping from database
   * @param {string} productId - Whop product ID
   * @returns {Promise<Object|null>} - Product mapping
   */
  async getProductMapping(productId) {
    try {
      const mapping = await database.getQuery(
        'SELECT * FROM product_mappings WHERE whop_product_id = ? AND is_active = 1',
        [productId]
      );

      return mapping;
    } catch (error) {
      logger.error('Error getting product mapping:', error);
      return null;
    }
  }

  /**
   * Process all configured integrations
   * @param {Object} purchaseData - Purchase data
   * @param {Object} mapping - Product mapping
   * @returns {Promise<Object>} - Integration results
   */
  async processIntegrations(purchaseData, mapping) {
    const results = {
      discord: null,
      notion: null,
      googleDrive: null
    };

    // Process Discord integration
    if (mapping.discord_role_id) {
      try {
        results.discord = await this.processDiscordIntegration(purchaseData, mapping);
      } catch (error) {
        logger.error('Discord integration error:', error);
        results.discord = {
          success: false,
          error: error.message
        };
      }
    }

    // Process Notion integration
    if (mapping.notion_page_id) {
      try {
        results.notion = await this.processNotionIntegration(purchaseData, mapping);
      } catch (error) {
        logger.error('Notion integration error:', error);
        results.notion = {
          success: false,
          error: error.message
        };
      }
    }

    // Process Google Drive integration
    if (mapping.google_drive_folder_id) {
      try {
        results.googleDrive = await this.processGoogleDriveIntegration(purchaseData, mapping);
      } catch (error) {
        logger.error('Google Drive integration error:', error);
        results.googleDrive = {
          success: false,
          error: error.message
        };
      }
    }

    return results;
  }

  /**
   * Process Discord integration
   * @param {Object} purchaseData - Purchase data
   * @param {Object} mapping - Product mapping
   * @returns {Promise<Object>} - Discord result
   */
  async processDiscordIntegration(purchaseData, mapping) {
    // Note: This assumes you have a way to map Whop user to Discord user
    // You might need to store Discord user IDs in your database
    const discordUserId = await this.getDiscordUserId(purchaseData.userId);

    if (!discordUserId) {
      return {
        success: false,
        error: 'Discord user ID not found for Whop user'
      };
    }

    const result = await discordService.assignRole(discordUserId, mapping.discord_role_id);

    // Log integration result
    await this.logIntegration('discord', 'assign_role', result, {
      userId: discordUserId,
      roleId: mapping.discord_role_id
    });

    return result;
  }

  /**
   * Process Notion integration
   * @param {Object} purchaseData - Purchase data
   * @param {Object} mapping - Product mapping
   * @returns {Promise<Object>} - Notion result
   */
  async processNotionIntegration(purchaseData, mapping) {
    const pageTitle = `Access for ${purchaseData.userName}`;
    const content = `Welcome ${purchaseData.userName}!\n\nYou now have access to ${purchaseData.productName}.\n\nAccess granted on: ${new Date().toLocaleString()}`;

    const result = await notionService.createPage(purchaseData, pageTitle, content);

    // Log integration result
    await this.logIntegration('notion', 'create_page', result, {
      userEmail: purchaseData.userEmail,
      productName: purchaseData.productName
    });

    return result;
  }

  /**
   * Process Google Drive integration
   * @param {Object} purchaseData - Purchase data
   * @param {Object} mapping - Product mapping
   * @returns {Promise<Object>} - Google Drive result
   */
  async processGoogleDriveIntegration(purchaseData, mapping) {
    // Share existing folder with user
    const result = await googleDriveService.shareFolder(
      mapping.google_drive_folder_id,
      purchaseData.userEmail,
      'reader'
    );

    // Log integration result
    await this.logIntegration('google_drive', 'share_folder', result, {
      userEmail: purchaseData.userEmail,
      folderId: mapping.google_drive_folder_id
    });

    return result;
  }

  /**
   * Send welcome message to user
   * @param {Object} purchaseData - Purchase data
   * @param {Object} mapping - Product mapping
   */
  async sendWelcomeMessage(purchaseData, mapping) {
    try {
      const welcomeMessage = mapping.welcome_message ||
        'Welcome! Your access has been granted. Enjoy your new content!';

      // Try to send via Discord if user has Discord ID
      const discordUserId = await this.getDiscordUserId(purchaseData.userId);
      if (discordUserId) {
        await discordService.sendDirectMessage(discordUserId, welcomeMessage);
      }

      // Log welcome message sent
      logger.info('Welcome message sent', {
        userId: purchaseData.userId,
        userEmail: purchaseData.userEmail
      });
    } catch (error) {
      logger.error('Error sending welcome message:', error);
    }
  }

  /**
   * Get Discord user ID for Whop user
   * @param {string} whopUserId - Whop user ID
   * @returns {Promise<string|null>} - Discord user ID
   */
  async getDiscordUserId(whopUserId) {
    try {
      // This would need to be implemented based on how you store user mappings
      // For now, return null - you'll need to implement user mapping logic
      return null;
    } catch (error) {
      logger.error('Error getting Discord user ID:', error);
      return null;
    }
  }

  /**
   * Log purchase processing
   * @param {Object} purchaseData - Purchase data
   * @param {Object} results - Integration results
   */
  async logPurchaseProcessing(purchaseData, results) {
    try {
      await database.runQuery(
        `INSERT INTO purchase_logs
         (whop_purchase_id, user_id, user_email, product_id, product_name, status,
          discord_action, notion_action, google_drive_action, processed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          purchaseData.purchaseId,
          purchaseData.userId,
          purchaseData.userEmail,
          purchaseData.productId,
          purchaseData.productName,
          'processed',
          results.discord ? JSON.stringify(results.discord) : null,
          results.notion ? JSON.stringify(results.notion) : null,
          results.googleDrive ? JSON.stringify(results.googleDrive) : null,
          new Date().toISOString()
        ]
      );
    } catch (error) {
      logger.error('Error logging purchase processing:', error);
    }
  }

  /**
   * Log purchase error
   * @param {Object} webhookData - Webhook data
   * @param {string} stage - Processing stage
   * @param {string} error - Error message
   */
  async logPurchaseError(webhookData, stage, error) {
    try {
      await database.runQuery(
        `INSERT INTO purchase_logs
         (whop_purchase_id, user_id, user_email, product_id, product_name, status,
          error_message, processed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          webhookData.purchase_id || 'unknown',
          webhookData.user_id || 'unknown',
          'unknown',
          webhookData.product_id || 'unknown',
          'unknown',
          'error',
          `${stage}: ${error}`,
          new Date().toISOString()
        ]
      );
    } catch (dbError) {
      logger.error('Error logging purchase error:', dbError);
    }
  }

  /**
   * Log integration result
   * @param {string} service - Service name
   * @param {string} action - Action performed
   * @param {Object} result - Result object
   * @param {Object} details - Additional details
   */
  async logIntegration(service, action, result, details = {}) {
    try {
      await database.runQuery(
        `INSERT INTO integration_logs (service, action, success, message, details)
         VALUES (?, ?, ?, ?, ?)`,
        [
          service,
          action,
          result.success ? 1 : 0,
          result.message || result.error || 'No message',
          JSON.stringify(details)
        ]
      );
    } catch (error) {
      logger.error('Error logging integration:', error);
    }
  }
}

module.exports = new PurchaseProcessor();
