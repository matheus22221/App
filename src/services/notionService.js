const { Client } = require('@notionhq/client');
const logger = require('../utils/logger');

class NotionService {
  constructor() {
    this.client = null;
    this.apiKey = process.env.NOTION_API_KEY;
    this.databaseId = process.env.NOTION_DATABASE_ID;
  }

  /**
   * Initialize Notion client
   * @returns {Object} - Initialization result
   */
  initialize() {
    try {
      if (!this.apiKey) {
        return {
          success: false,
          error: 'Notion API key not configured'
        };
      }

      this.client = new Client({
        auth: this.apiKey
      });

      return { success: true };
    } catch (error) {
      logger.error('Failed to initialize Notion client:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create a new page in Notion database
   * @param {Object} userData - User information
   * @param {string} pageTitle - Page title
   * @param {string} content - Page content
   * @returns {Promise<Object>} - Creation result
   */
  async createPage(userData, pageTitle, content) {
    try {
      if (!this.client) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      if (!this.databaseId) {
        return {
          success: false,
          error: 'Notion database ID not configured'
        };
      }

      const response = await this.client.pages.create({
        parent: {
          database_id: this.databaseId
        },
        properties: {
          title: {
            title: [
              {
                text: {
                  content: pageTitle
                }
              }
            ]
          },
          'User Email': {
            email: userData.userEmail
          },
          'User ID': {
            rich_text: [
              {
                text: {
                  content: userData.userId
                }
              }
            ]
          },
          'Product Name': {
            rich_text: [
              {
                text: {
                  content: userData.productName || 'Unknown Product'
                }
              }
            ]
          },
          'Access Granted': {
            date: {
              start: new Date().toISOString().split('T')[0]
            }
          },
          'Status': {
            select: {
              name: 'Active'
            }
          }
        },
        children: [
          {
            object: 'block',
            type: 'paragraph',
            paragraph: {
              rich_text: [
                {
                  type: 'text',
                  text: {
                    content: content
                  }
                }
              ]
            }
          }
        ]
      });

      logger.info('Notion page created successfully', {
        pageId: response.id,
        userEmail: userData.userEmail
      });

      return {
        success: true,
        data: {
          pageId: response.id,
          url: response.url
        }
      };
    } catch (error) {
      logger.error('Error creating Notion page:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Update an existing page in Notion database
   * @param {string} pageId - Notion page ID
   * @param {Object} updates - Properties to update
   * @returns {Promise<Object>} - Update result
   */
  async updatePage(pageId, updates) {
    try {
      if (!this.client) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      const response = await this.client.pages.update({
        page_id: pageId,
        properties: updates
      });

      logger.info('Notion page updated successfully', { pageId });

      return {
        success: true,
        data: response
      };
    } catch (error) {
      logger.error('Error updating Notion page:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Search for pages in Notion database
   * @param {string} query - Search query
   * @returns {Promise<Object>} - Search result
   */
  async searchPages(query) {
    try {
      if (!this.client) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      const response = await this.client.search({
        query: query,
        filter: {
          property: 'object',
          value: 'page'
        }
      });

      return {
        success: true,
        data: response.results
      };
    } catch (error) {
      logger.error('Error searching Notion pages:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get database schema
   * @returns {Promise<Object>} - Database schema
   */
  async getDatabaseSchema() {
    try {
      if (!this.client) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      if (!this.databaseId) {
        return {
          success: false,
          error: 'Notion database ID not configured'
        };
      }

      const response = await this.client.databases.retrieve({
        database_id: this.databaseId
      });

      return {
        success: true,
        data: {
          id: response.id,
          title: response.title[0]?.plain_text || 'Untitled',
          properties: Object.keys(response.properties)
        }
      };
    } catch (error) {
      logger.error('Error fetching Notion database schema:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Test Notion connection
   * @returns {Promise<Object>} - Test result
   */
  async testConnection() {
    try {
      const initResult = this.initialize();
      if (!initResult.success) {
        return initResult;
      }

      const schemaResult = await this.getDatabaseSchema();
      if (schemaResult.success) {
        return {
          success: true,
          message: 'Notion connection successful',
          database: schemaResult.data.title
        };
      }

      return schemaResult;
    } catch (error) {
      logger.error('Notion connection test failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new NotionService();
