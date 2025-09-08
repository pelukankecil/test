const express = require('express');
const multer = require('multer');
const { promises: { writeFile } } = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const { eq } = require('drizzle-orm'); // Diperlukan untuk query 'where'
const { ensureStorageDirectories, titleFromFilename } = require('../utils/helpers');

// Mengimpor koneksi dan skema Drizzle
const { db } = require('../orm/drizzle');
const { documents } = require('../orm/schema');

const router = express.Router();

// Konfigurasi Multer untuk menyimpan file di memori
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

/**
 * Endpoint untuk mengunggah satu atau lebih dokumen.
 * Setiap file yang berhasil diunggah akan disimpan sebagai 'draft'
 * dan diberi ID batch yang sama.
 */
router.post('/upload', upload.array('documentFiles'), async (req, res) => {
  try {
    await ensureStorageDirectories();

    const files = req.files;
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'Tidak ada file yang diunggah.' });
    }

    const uploaded = [];
    const failed = [];
    const uploadBatchId = `batch_${randomUUID()}`; // ID unik untuk sesi unggah ini

    await Promise.all(files.map(async (file) => {
      const title = titleFromFilename(file.originalname);
      const isPdf = file.mimetype === 'application/pdf' || /\.pdf$/i.test(file.originalname);

      if (!isPdf) {
        failed.push({ filename: file.originalname, reason: 'Tipe file tidak didukung (hanya PDF).' });
        return;
      }

      try {
        const uniqueFilename = `${Date.now()}-${randomUUID()}${path.extname(file.originalname)}`;
        const filePath = path.join(__dirname, '..', 'storage', 'documents', uniqueFilename);

        await writeFile(filePath, file.buffer);

        // Menyimpan data ke database, termasuk batchId
        const [newDocument] = await db.insert(documents).values({
          batchId: uploadBatchId, // Menyimpan ID batch yang sama untuk semua file dalam satu request
          title: title,
          filename: file.originalname,
          filePath: uniqueFilename,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          status: 'draft',
          createdAt: new Date(),
        }).returning();

        uploaded.push({
          id: newDocument.id,
          title: newDocument.title,
          filename: newDocument.filename,
          mimeType: newDocument.mimeType,
          sizeBytes: newDocument.sizeBytes,
          createdAt: newDocument.createdAt.toISOString(),
        });

      } catch (dbError) {
        console.error(`Gagal menyimpan file ${file.originalname} ke DB:`, dbError);
        failed.push({ filename: file.originalname, reason: 'Gagal menyimpan data ke database.' });
      }
    }));

    return res.status(201).json({
      uploadBatchId,
      uploaded,
      failed,
    });

  } catch (error) {
    console.error('Error kritis pada endpoint /upload:', error);
    return res.status(500).json({ error: 'Terjadi kesalahan internal pada server.' });
  }
});

/**
 * ENDPOINT BARU: Mengambil semua dokumen dalam satu batch.
 * Digunakan oleh halaman "Pilih File" untuk menampilkan draf yang baru saja diunggah.
 */
router.get('/batch/:batchId', async (req, res) => {
  try {
    const { batchId } = req.params;

    if (!batchId) {
      return res.status(400).json({ error: 'Batch ID tidak ditemukan.' });
    }

    // Query ke database untuk mencari semua dokumen dengan batchId yang cocok
    const batchDocuments = await db.select().from(documents).where(eq(documents.batchId, batchId));

    if (!batchDocuments || batchDocuments.length === 0) {
      return res.status(404).json({ error: 'Tidak ada dokumen yang ditemukan untuk batch ini.' });
    }

    return res.status(200).json(batchDocuments);

  } catch (error) {
    console.error(`Error saat mengambil batch ${req.params.batchId}:`, error);
    return res.status(500).json({ error: 'Terjadi kesalahan internal pada server.' });
  }
});


module.exports = router;

