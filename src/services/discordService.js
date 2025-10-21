const { Client, GatewayIntentBits, PermissionFlagsBits } = require('discord.js');
const logger = require('../utils/logger');

class DiscordService {
  constructor() {
    this.client = null;
    this.botToken = process.env.DISCORD_BOT_TOKEN;
    this.guildId = process.env.DISCORD_GUILD_ID;
    this.isConnected = false;
  }

  /**
   * Initialize Discord bot connection
   * @returns {Promise<Object>} - Connection result
   */
  async initialize() {
    try {
      if (!this.botToken) {
        return {
          success: false,
          error: 'Discord bot token not configured'
        };
      }

      this.client = new Client({
        intents: [
          GatewayIntentBits.Guilds,
          GatewayIntentBits.GuildMembers,
          GatewayIntentBits.GuildMessages
        ]
      });

      // Set up event handlers
      this.client.once('ready', () => {
        logger.info('Discord bot connected successfully');
        this.isConnected = true;
      });

      this.client.on('error', (error) => {
        logger.error('Discord bot error:', error);
        this.isConnected = false;
      });

      await this.client.login(this.botToken);

      // Wait for connection
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Discord connection timeout'));
        }, 10000);

        this.client.once('ready', () => {
          clearTimeout(timeout);
          resolve();
        });
      });

      return { success: true };
    } catch (error) {
      logger.error('Failed to initialize Discord bot:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Assign role to user
   * @param {string} userId - Discord user ID
   * @param {string} roleId - Discord role ID
   * @returns {Promise<Object>} - Assignment result
   */
  async assignRole(userId, roleId) {
    try {
      if (!this.isConnected || !this.client) {
        await this.initialize();
      }

      if (!this.isConnected) {
        return {
          success: false,
          error: 'Discord bot not connected'
        };
      }

      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) {
        return {
          success: false,
          error: 'Discord guild not found'
        };
      }

      const member = await guild.members.fetch(userId);
      if (!member) {
        return {
          success: false,
          error: 'Discord user not found in guild'
        };
      }

      const role = guild.roles.cache.get(roleId);
      if (!role) {
        return {
          success: false,
          error: 'Discord role not found'
        };
      }

      await member.roles.add(role);

      logger.info('Discord role assigned successfully', {
        userId,
        roleId,
        roleName: role.name
      });

      return {
        success: true,
        message: `Role ${role.name} assigned to user`
      };
    } catch (error) {
      logger.error('Error assigning Discord role:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Remove role from user
   * @param {string} userId - Discord user ID
   * @param {string} roleId - Discord role ID
   * @returns {Promise<Object>} - Removal result
   */
  async removeRole(userId, roleId) {
    try {
      if (!this.isConnected || !this.client) {
        await this.initialize();
      }

      if (!this.isConnected) {
        return {
          success: false,
          error: 'Discord bot not connected'
        };
      }

      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) {
        return {
          success: false,
          error: 'Discord guild not found'
        };
      }

      const member = await guild.members.fetch(userId);
      if (!member) {
        return {
          success: false,
          error: 'Discord user not found in guild'
        };
      }

      const role = guild.roles.cache.get(roleId);
      if (!role) {
        return {
          success: false,
          error: 'Discord role not found'
        };
      }

      await member.roles.remove(role);

      logger.info('Discord role removed successfully', {
        userId,
        roleId,
        roleName: role.name
      });

      return {
        success: true,
        message: `Role ${role.name} removed from user`
      };
    } catch (error) {
      logger.error('Error removing Discord role:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Send direct message to user
   * @param {string} userId - Discord user ID
   * @param {string} message - Message content
   * @returns {Promise<Object>} - Send result
   */
  async sendDirectMessage(userId, message) {
    try {
      if (!this.isConnected || !this.client) {
        await this.initialize();
      }

      if (!this.isConnected) {
        return {
          success: false,
          error: 'Discord bot not connected'
        };
      }

      const user = await this.client.users.fetch(userId);
      if (!user) {
        return {
          success: false,
          error: 'Discord user not found'
        };
      }

      await user.send(message);

      logger.info('Discord direct message sent successfully', {
        userId,
        messageLength: message.length
      });

      return {
        success: true,
        message: 'Direct message sent successfully'
      };
    } catch (error) {
      logger.error('Error sending Discord direct message:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get guild roles
   * @returns {Promise<Object>} - Guild roles
   */
  async getGuildRoles() {
    try {
      if (!this.isConnected || !this.client) {
        await this.initialize();
      }

      if (!this.isConnected) {
        return {
          success: false,
          error: 'Discord bot not connected'
        };
      }

      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) {
        return {
          success: false,
          error: 'Discord guild not found'
        };
      }

      const roles = guild.roles.cache
        .filter(role => !role.managed && role.id !== guild.id)
        .map(role => ({
          id: role.id,
          name: role.name,
          color: role.color,
          position: role.position
        }))
        .sort((a, b) => b.position - a.position);

      return {
        success: true,
        data: roles
      };
    } catch (error) {
      logger.error('Error fetching Discord guild roles:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Test Discord connection
   * @returns {Promise<Object>} - Test result
   */
  async testConnection() {
    try {
      const result = await this.initialize();
      if (result.success) {
        const rolesResult = await this.getGuildRoles();
        return {
          success: true,
          message: 'Discord connection successful',
          guildRoles: rolesResult.success ? rolesResult.data.length : 0
        };
      }
      return result;
    } catch (error) {
      logger.error('Discord connection test failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new DiscordService();
