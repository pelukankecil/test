const { drizzle } = require('drizzle-orm/node-postgres');
const { Pool } = require('pg');
require('dotenv').config(); // Memuat variabel dari file .env jika ada

// Konfigurasi koneksi database menggunakan environment variables
// Variabel ini akan disediakan oleh docker-compose.yml
const pool = new Pool({
  host: process.env.DATABASE_HOST || 'localhost',
  port: 5432,
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'password',
  database: process.env.DATABASE_NAME || 'mydatabase',
});

const db = drizzle(pool);

// Ekspor instance 'db' untuk digunakan di file lain
module.exports = { db };
