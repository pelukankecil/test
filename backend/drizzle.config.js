// backend/drizzle.config.js
require('dotenv').config();

module.exports = {
  schema: './orm/schema.js',
  out: './orm/migrations',
  dialect: 'postgresql', // <-- UBAH BARIS INI
  dbCredentials: {
    host: process.env.DATABASE_HOST || 'localhost',
    port: 5432,
    user: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'password',
    database: process.env.DATABASE_NAME || 'mydatabase',
  },
};