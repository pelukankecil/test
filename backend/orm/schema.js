const { pgTable, serial, varchar, integer, timestamp, jsonb } = require('drizzle-orm/pg-core');

// Mendefinisikan skema untuk tabel 'documents'
const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  
  // Tambahkan kolom batchId untuk mengelompokkan unggahan
  batchId: varchar('batch_id', { length: 256 }).notNull(),

  title: varchar('title', { length: 256 }).notNull(),
  filename: varchar('filename', { length: 256 }).notNull(),
  filePath: varchar('file_path', { length: 256 }).notNull(),
  mimeType: varchar('mime_type', { length: 100 }),
  sizeBytes: integer('size_bytes'),
  status: varchar('status', { length: 50 }).default('draft').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),

  updatedAt: timestamp('updated_at'),
  signers: jsonb('signers').default('[]'),
});

module.exports = {
  documents,
};
