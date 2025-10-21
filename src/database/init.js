const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

class DB {
  constructor() {
    this.db = null;
  }

  init() {
    try {
      // Cria a pasta data se não existir
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

      const dbPath = process.env.DATABASE_PATH || path.join(dataDir, 'app.db');

      // Conecta ao SQLite usando better-sqlite3
      this.db = new Database(dbPath);
      logger.info('Connected to SQLite database');

      this.createTables();
      this.insertDefaultConfig();

      return this.db;
    } catch (error) {
      logger.error('Erro ao inicializar o banco de dados:', error);
      throw error;
    }
  }

  createTables() {
    const tables = [
      `CREATE TABLE IF NOT EXISTS config (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS product_mappings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        whop_product_id TEXT NOT NULL,
        product_name TEXT NOT NULL,
        discord_role_id TEXT,
        notion_page_id TEXT,
        google_drive_folder_id TEXT,
        welcome_message TEXT,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS purchase_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        whop_purchase_id TEXT UNIQUE NOT NULL,
        user_id TEXT NOT NULL,
        user_email TEXT,
        product_id TEXT NOT NULL,
        product_name TEXT,
        status TEXT NOT NULL,
        discord_action TEXT,
        notion_action TEXT,
        google_drive_action TEXT,
        error_message TEXT,
        processed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS integration_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        service TEXT NOT NULL,
        action TEXT NOT NULL,
        success BOOLEAN NOT NULL,
        message TEXT,
        details TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS webhook_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        source TEXT NOT NULL,
        event_type TEXT NOT NULL,
        payload TEXT NOT NULL,
        processed BOOLEAN DEFAULT 0,
        error_message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`
    ];

    tables.forEach((sql) => this.run(sql));
    logger.info('Database tables created successfully');
  }

  insertDefaultConfig() {
    const defaultConfigs = [
      { key: 'welcome_message', value: 'Welcome! Your access has been granted. Enjoy your new content!' },
      { key: 'discord_enabled', value: 'false' },
      { key: 'notion_enabled', value: 'false' },
      { key: 'google_drive_enabled', value: 'false' }
    ];

    const stmt = this.db.prepare('INSERT OR IGNORE INTO config (key, value) VALUES (?, ?)');
    defaultConfigs.forEach((cfg) => stmt.run(cfg.key, cfg.value));
  }

  // Métodos genéricos
  run(sql, params = []) {
    const stmt = this.db.prepare(sql);
    return stmt.run(params);
  }

  get(sql, params = []) {
    const stmt = this.db.prepare(sql);
    return stmt.get(params);
  }

  all(sql, params = []) {
    const stmt = this.db.prepare(sql);
    return stmt.all(params);
  }

  close() {
    if (this.db) {
      this.db.close();
      logger.info('Database connection closed');
    }
  }
}

module.exports = new DB();
