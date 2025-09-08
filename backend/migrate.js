// backend/migrate.js
const { drizzle } = require('drizzle-orm/node-postgres');
const { migrate } = require('drizzle-orm/node-postgres/migrator');
const { Pool } = require('pg');
require('dotenv').config();

const runMigrations = async () => {
  // Gunakan environment variables yang sama dengan aplikasi utama Anda
  const pool = new Pool({
    host: process.env.DATABASE_HOST,
    port: 5432,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
  });

  const db = drizzle(pool);

  console.log('Running database migrations...');
  
  // Arahkan ke folder migrasi yang sudah Anda buat
  await migrate(db, { migrationsFolder: './orm/migrations' });
  
  console.log('Migrations completed successfully!');
  
  await pool.end();
};

runMigrations().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
});