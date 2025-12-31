/**
 * PostgreSQL Database Connection Pool
 */

import pg from 'pg';
const { Pool } = pg;

// Load config from environment
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5433'), // Docker PostgreSQL on port 5433
  database: process.env.DB_NAME || 'chat_assistant_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || undefined, // Trust auth - no password
  
  // Connection pool settings
  max: 20, // Maximum number of clients in pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 5000, // Return error after 5 seconds if connection failed
};

// Create connection pool
export const pool = new Pool(config);

// Test connection on startup
pool.on('connect', () => {
  console.log('✅ Database connected');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected database error:', err);
});

/**
 * Test database connection
 */
export async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    
    console.log('🔌 Database connection test successful');
    console.log('📅 Server time:', result.rows[0].now);
    return true;
  } catch (error) {
    console.error('❌ Database connection test failed:', error.message);
    return false;
  }
}

/**
 * Execute a query
 */
export async function query(text, params) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    
    if (duration > 100) {
      console.log('⚠️  Slow query:', { text, duration, rows: result.rowCount });
    }
    
    return result;
  } catch (error) {
    console.error('❌ Database query error:', error.message);
    throw error;
  }
}

/**
 * Get a client from pool (for transactions)
 */
export async function getClient() {
  return await pool.connect();
}

/**
 * Close all connections (for graceful shutdown)
 */
export async function closePool() {
  await pool.end();
  console.log('🔌 Database pool closed');
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n⏸️  Shutting down gracefully...');
  await closePool();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n⏸️  Shutting down gracefully...');
  await closePool();
  process.exit(0);
});
