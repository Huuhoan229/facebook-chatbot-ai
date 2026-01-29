const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DATABASE_PATH || './database.sqlite';
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Bảng cấu hình
  db.run(`CREATE TABLE IF NOT EXISTS config (
    key TEXT PRIMARY KEY,
    value TEXT
  )`);

  // Bảng sản phẩm
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT,
    cover_image TEXT,
    freeship INTEGER DEFAULT 0,
    gifts TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Bảng quà tặng
  db.run(`CREATE TABLE IF NOT EXISTS gifts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    image TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Bảng kho ảnh
  db.run(`CREATE TABLE IF NOT EXISTS image_gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    image_url TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  )`);

  // Bảng khách hàng
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    facebook_id TEXT UNIQUE,
    name TEXT,
    phone TEXT,
    address TEXT,
    first_contact DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_contact DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Bảng lịch sử chat (để lưu context)
  db.run(`CREATE TABLE IF NOT EXISTS chat_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    message TEXT,
    is_bot INTEGER DEFAULT 0,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  )`);

  // Bảng thống kê token
  db.run(`CREATE TABLE IF NOT EXISTS token_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    tokens_used INTEGER,
    cost_vnd REAL,
    ai_provider TEXT,
    ai_model TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
  )`);

  // Bảng cấu hình AI
  db.run(`CREATE TABLE IF NOT EXISTS ai_config (
    id INTEGER PRIMARY KEY,
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    api_key TEXT,
    cost_per_million_tokens REAL,
    enabled INTEGER DEFAULT 1
  )`);

  // Insert default config
  db.run(`INSERT OR IGNORE INTO config (key, value) VALUES 
    ('bot_enabled', 'true'),
    ('training_prompt', 'Bạn là trợ lý AI chuyên nghiệp, thân thiện và nhiệt tình. Nhiệm vụ của bạn là tư vấn sản phẩm cho khách hàng.'),
    ('required_info_name', 'true'),
    ('required_info_phone', 'true'),
    ('required_info_address', 'false'),
    ('page_access_token', ''),
    ('page_id', ''),
    ('verify_token', 'MY_VERIFY_TOKEN_123')
  `);

  // Insert default AI configs (các AI provider giá rẻ)
  db.run(`INSERT OR IGNORE INTO ai_config (id, provider, model, cost_per_million_tokens) VALUES 
    (1, 'openai', 'gpt-4o-mini', 0.15),
    (2, 'openai', 'gpt-3.5-turbo', 0.50),
    (3, 'gemini', 'gemini-1.5-flash', 0.075),
    (4, 'gemini', 'gemini-1.5-pro', 1.25)
  `);
});

module.exports = db;
