const axios = require('axios');
const crypto = require('crypto');
const logger = require('../utils/logger');

class WhopService {
  constructor() {
    this.apiKey = process.env.WHOP_API_KEY;
    this.appId = process.env.NEXT_PUBLIC_WHOP_APP_ID;
    this.companyId = process.env.NEXT_PUBLIC_WHOP_COMPANY_ID;
    this.baseURL = 'https://api.whop.com/api/v2';
  }

  /**
   * Verify webhook signature
   * @param {string} payload - Raw request body
   * @param {string} signature - Webhook signature header
   * @param {string} secret - Webhook secret
   * @returns {boolean} - Whether signature is valid
   */
  verifyWebhookSignature(payload, signature, secret) {
    try {
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(payload, 'utf8')
        .digest('hex');

      const receivedSignature = signature.replace('sha256=', '');

      return crypto.timingSafeEqual(
        Buffer.from(expectedSignature, 'hex'),
        Buffer.from(receivedSignature, 'hex')
      );
    } catch (error) {
      logger.error('Error verifying webhook signature:', error);
      return false;
    }
  }

  /**
   * Get user information from Whop
   * @param {string} userId - Whop user ID
   * @returns {Object} - User information
   */
  async getUser(userId) {
    try {
      const response = await axios.get(`${this.baseURL}/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Whop user fetched successfully', { userId });
      return { success: true, data: response.data };
    } catch (error) {
      logger.error('Error fetching Whop user:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Get product information from Whop
   * @param {string} productId - Whop product ID
   * @returns {Object} - Product information
   */
  async getProduct(productId) {
    try {
      const response = await axios.get(`${this.baseURL}/products/${productId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Whop product fetched successfully', { productId });
      return { success: true, data: response.data };
    } catch (error) {
      logger.error('Error fetching Whop product:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Get purchase information from Whop
   * @param {string} purchaseId - Whop purchase ID
   * @returns {Object} - Purchase information
   */
  async getPurchase(purchaseId) {
    try {
      const response = await axios.get(`${this.baseURL}/purchases/${purchaseId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      logger.info('Whop purchase fetched successfully', { purchaseId });
      return { success: true, data: response.data };
    } catch (error) {
      logger.error('Error fetching Whop purchase:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Validate purchase and extract relevant information
   * @param {Object} webhookData - Webhook payload
   * @returns {Object} - Validated purchase data
   */
  async validatePurchase(webhookData) {
    try {
      const { purchase_id, user_id, product_id, status } = webhookData;

      // Check if purchase is approved
      if (status !== 'approved') {
        return {
          success: false,
          error: `Purchase status is ${status}, not approved`
        };
      }

      // Get detailed purchase information
      const purchaseResult = await this.getPurchase(purchase_id);
      if (!purchaseResult.success) {
        return purchaseResult;
      }

      const purchase = purchaseResult.data;

      // Get user information
      const userResult = await this.getUser(user_id);
      if (!userResult.success) {
        return userResult;
      }

      const user = userResult.data;

      // Get product information
      const productResult = await this.getProduct(product_id);
      if (!productResult.success) {
        return productResult;
      }

      const product = productResult.data;

      return {
        success: true,
        data: {
          purchaseId: purchase_id,
          userId: user_id,
          userEmail: user.email,
          userName: user.username || user.email,
          productId: product_id,
          productName: product.name,
          purchase: purchase,
          user: user,
          product: product
        }
      };
    } catch (error) {
      logger.error('Error validating purchase:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Send welcome message to user (if Whop supports it)
   * @param {string} userId - Whop user ID
   * @param {string} message - Welcome message
   * @returns {Object} - Result of sending message
   */
  async sendWelcomeMessage(userId, message) {
    try {
      // Note: This would depend on Whop's API capabilities
      // For now, we'll just log the message
      logger.info('Welcome message would be sent to user', {
        userId,
        message
      });

      return {
        success: true,
        message: 'Welcome message logged (Whop API may not support direct messaging)'
      };
    } catch (error) {
      logger.error('Error sending welcome message:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new WhopService();
