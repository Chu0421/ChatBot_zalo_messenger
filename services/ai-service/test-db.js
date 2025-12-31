// Quick test PostgreSQL connection
import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host: '127.0.0.1',
  port: 5433,  // Docker PostgreSQL on port 5433
  database: 'chat_assistant_db',
  user: 'postgres'
});

try {
  const client = await pool.connect();
  const result = await client.query('SELECT NOW(), COUNT(*) as products FROM products');
  console.log('✅ Connection successful!');
  console.log('📅 Server time:', result.rows[0].now);
  console.log('📦 Products count:', result.rows[0].products);
  client.release();
  await pool.end();
  process.exit(0);
} catch (error) {
  console.error('❌ Connection failed:', error.message);
  process.exit(1);
}
