const { google } = require('googleapis');
const logger = require('../utils/logger');

class GoogleDriveService {
  constructor() {
    this.client = null;
    this.drive = null;
    this.clientId = process.env.GOOGLE_CLIENT_ID;
    this.clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    this.refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  }

  /**
   * Initialize Google Drive client
   * @returns {Object} - Initialization result
   */
  initialize() {
    try {
      if (!this.clientId || !this.clientSecret || !this.refreshToken) {
        return {
          success: false,
          error: 'Google Drive credentials not configured'
        };
      }

      const oauth2Client = new google.auth.OAuth2(
        this.clientId,
        this.clientSecret,
        'urn:ietf:wg:oauth:2.0:oob'
      );

      oauth2Client.setCredentials({
        refresh_token: this.refreshToken
      });

      this.client = oauth2Client;
      this.drive = google.drive({ version: 'v3', auth: oauth2Client });

      return { success: true };
    } catch (error) {
      logger.error('Failed to initialize Google Drive client:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create a folder in Google Drive
   * @param {string} folderName - Name of the folder
   * @param {string} parentFolderId - Parent folder ID (optional)
   * @returns {Promise<Object>} - Creation result
   */
  async createFolder(folderName, parentFolderId = null) {
    try {
      if (!this.drive) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      const fileMetadata = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder'
      };

      if (parentFolderId) {
        fileMetadata.parents = [parentFolderId];
      }

      const response = await this.drive.files.create({
        resource: fileMetadata,
        fields: 'id, name, webViewLink'
      });

      logger.info('Google Drive folder created successfully', {
        folderId: response.data.id,
        folderName
      });

      return {
        success: true,
        data: {
          folderId: response.data.id,
          name: response.data.name,
          webViewLink: response.data.webViewLink
        }
      };
    } catch (error) {
      logger.error('Error creating Google Drive folder:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Share folder with user
   * @param {string} folderId - Google Drive folder ID
   * @param {string} userEmail - User email address
   * @param {string} role - Permission role (reader, writer, owner)
   * @returns {Promise<Object>} - Sharing result
   */
  async shareFolder(folderId, userEmail, role = 'reader') {
    try {
      if (!this.drive) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      const permission = {
        type: 'user',
        role: role,
        emailAddress: userEmail
      };

      const response = await this.drive.permissions.create({
        fileId: folderId,
        resource: permission,
        sendNotificationEmail: true
      });

      logger.info('Google Drive folder shared successfully', {
        folderId,
        userEmail,
        role
      });

      return {
        success: true,
        data: {
          permissionId: response.data.id,
          userEmail,
          role
        }
      };
    } catch (error) {
      logger.error('Error sharing Google Drive folder:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get folder information
   * @param {string} folderId - Google Drive folder ID
   * @returns {Promise<Object>} - Folder information
   */
  async getFolderInfo(folderId) {
    try {
      if (!this.drive) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      const response = await this.drive.files.get({
        fileId: folderId,
        fields: 'id, name, webViewLink, createdTime, modifiedTime'
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      logger.error('Error getting Google Drive folder info:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * List files in folder
   * @param {string} folderId - Google Drive folder ID
   * @returns {Promise<Object>} - Files list
   */
  async listFolderContents(folderId) {
    try {
      if (!this.drive) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      const response = await this.drive.files.list({
        q: `'${folderId}' in parents`,
        fields: 'files(id, name, mimeType, webViewLink, size)'
      });

      return {
        success: true,
        data: response.data.files
      };
    } catch (error) {
      logger.error('Error listing Google Drive folder contents:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Create a document in Google Drive
   * @param {string} documentName - Name of the document
   * @param {string} content - Document content
   * @param {string} parentFolderId - Parent folder ID (optional)
   * @returns {Promise<Object>} - Creation result
   */
  async createDocument(documentName, content, parentFolderId = null) {
    try {
      if (!this.drive) {
        const initResult = this.initialize();
        if (!initResult.success) {
          return initResult;
        }
      }

      const fileMetadata = {
        name: documentName,
        mimeType: 'application/vnd.google-apps.document'
      };

      if (parentFolderId) {
        fileMetadata.parents = [parentFolderId];
      }

      const response = await this.drive.files.create({
        resource: fileMetadata,
        fields: 'id, name, webViewLink'
      });

      // Add content to the document
      if (content) {
        await this.drive.files.update({
          fileId: response.data.id,
          media: {
            mimeType: 'text/plain',
            body: content
          }
        });
      }

      logger.info('Google Drive document created successfully', {
        documentId: response.data.id,
        documentName
      });

      return {
        success: true,
        data: {
          documentId: response.data.id,
          name: response.data.name,
          webViewLink: response.data.webViewLink
        }
      };
    } catch (error) {
      logger.error('Error creating Google Drive document:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Test Google Drive connection
   * @returns {Promise<Object>} - Test result
   */
  async testConnection() {
    try {
      const initResult = this.initialize();
      if (!initResult.success) {
        return initResult;
      }

      // Try to list files to test connection
      const response = await this.drive.files.list({
        pageSize: 1,
        fields: 'files(id, name)'
      });

      return {
        success: true,
        message: 'Google Drive connection successful',
        filesCount: response.data.files.length
      };
    } catch (error) {
      logger.error('Google Drive connection test failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new GoogleDriveService();
