const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'leaderboard.db');

function initDatabase() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) return reject(err);
      
      db.serialize(() => {
        db.run('PRAGMA journal_mode = WAL');
        db.run('PRAGMA synchronous = NORMAL');

        db.run(`
          CREATE TABLE IF NOT EXISTS trades (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_address TEXT NOT NULL,
            coin TEXT NOT NULL,
            side TEXT NOT NULL,
            price REAL NOT NULL,
            size REAL NOT NULL,
            volume REAL NOT NULL,
            timestamp INTEGER NOT NULL,
            trade_id TEXT UNIQUE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        db.run('CREATE INDEX IF NOT EXISTS idx_trades_user ON trades(user_address)');
        db.run('CREATE INDEX IF NOT EXISTS idx_trades_timestamp ON trades(timestamp)');
        db.run('CREATE INDEX IF NOT EXISTS idx_trades_user_timestamp ON trades(user_address, timestamp)');

        db.run(`
          CREATE TABLE IF NOT EXISTS users (
            address TEXT PRIMARY KEY,
            first_seen INTEGER NOT NULL,
            last_seen INTEGER NOT NULL,
            total_trades INTEGER DEFAULT 0,
            total_volume REAL DEFAULT 0,
            backfilled INTEGER DEFAULT 0
          )
        `);

        db.run('CREATE INDEX IF NOT EXISTS idx_users_last_seen ON users(last_seen)');
        db.run('CREATE INDEX IF NOT EXISTS idx_users_total_volume ON users(total_volume DESC)');
        
        resolve(db);
      });
    });
  });
}

module.exports = { initDatabase, DB_PATH };
