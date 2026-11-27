const mysql = require('mysql2/promise');
require('dotenv').config();

const sslConfig = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined;

const basePoolOptions = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: sslConfig,
  connectTimeout: 30000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function initializeDatabase() {
  const dbName = process.env.DB_NAME || 'klcap_db';
  const initPool = mysql.createPool(basePoolOptions);

  try {
    // Create DB if not exists
    await initPool.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`Database '${dbName}' is ready.`);
  } finally {
    await initPool.end().catch(() => {});
  }

  // Switch to the newly created DB
  const pool = mysql.createPool({
    ...basePoolOptions,
    database: dbName
  });

  // Create Tables
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      first_name VARCHAR(100),
      last_name VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const createExperimentsTable = `
    CREATE TABLE IF NOT EXISTS experiments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      dataset_name VARCHAR(255) NOT NULL,
      num_rows INT,
      num_cols INT,
      missing_ratio FLOAT,
      class_imbalance FLOAT,
      target_type VARCHAR(50),
      recommended_pipeline VARCHAR(255),
      confidence FLOAT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  await pool.query(createUsersTable);
  await pool.query(createExperimentsTable);
  console.log("Tables initialized successfully.");

  return pool;
}

let poolPromise = null;

function getPool() {
  if (!poolPromise) {
    poolPromise = initializeDatabase().catch((error) => {
      console.error("Database initialization failed:", error.message);
      // Reset so subsequent requests can retry instead of failing forever
      poolPromise = null;
      throw error;
    });
  }
  return poolPromise;
}

// Kick off initial connection on startup without crashing on transient cold-start timeouts
getPool().catch(() => {});

// Export a thenable so existing `await dbPromise` calls automatically get/retry the pool
module.exports = {
  then(resolve, reject) {
    return getPool().then(resolve, reject);
  }
};
