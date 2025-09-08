const express = require('express');
const multer = require('multer');
const { promises: { writeFile } } = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const { eq } = require('drizzle-orm');
const { db } = require('../orm/drizzle');
const { documents } = require('../orm/schema');
const { ensureStorageDirectories, titleFromFilename } = require('../utils/helpers');

const router = express.Router();

// Konfigurasi Multer untuk menyimpan file di memori
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

/**
 * Endpoint untuk mengunggah satu atau lebih dokumen.
 */
router.post('/upload', upload.array('documentFiles'), async (req, res) => {
  // ... (kode endpoint /upload Anda tidak berubah)
  try {
    await ensureStorageDirectories();

    const files = req.files;
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'Tidak ada file yang diunggah.' });
    }

    const uploaded = [];
    const failed = [];
    const uploadBatchId = `batch_${randomUUID()}`;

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

        const [newDocument] = await db.insert(documents).values({
          batchId: uploadBatchId,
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
 * Endpoint untuk mengambil semua dokumen dalam satu batch.
 */
router.get('/batch/:batchId', async (req, res) => {
  // ... (kode endpoint /batch/:batchId Anda tidak berubah)
  try {
    const { batchId } = req.params;

    if (!batchId) {
      return res.status(400).json({ error: 'Batch ID tidak ditemukan.' });
    }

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


/**
 * Endpoint untuk mengambil SEMUA dokumen.
 */
router.get('/', async (req, res) => {
  try {
    const allDocuments = await db.select().from(documents);
    return res.status(200).json(allDocuments);
  } catch (error) {
    console.error(`Error saat mengambil semua dokumen:`, error);
    return res.status(500).json({ error: 'Terjadi kesalahan internal pada server.' });
  }
});


/**
 * Endpoint untuk mengambil detail satu dokumen berdasarkan ID.
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const docId = parseInt(id, 10);

    if (isNaN(docId)) {
      return res.status(400).json({ error: 'ID Dokumen tidak valid.' });
    }

    const [document] = await db.select().from(documents).where(eq(documents.id, docId));

    if (!document) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
    }

    return res.status(200).json(document);

  } catch (error) {
    console.error(`Error saat mengambil dokumen ${req.params.id}:`, error);
    return res.status(500).json({ error: 'Terjadi kesalahan internal pada server.' });
  }
});

/**
 * ENDPOINT BARU: Menyimpan metadata tanda tangan ke dokumen.
 * Menerima body: { signer: "...", position: { page, x, y } }
 */
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const docId = parseInt(id, 10);

    const { signer, position } = req.body;

    if (isNaN(docId)) {
      return res.status(400).json({ error: 'ID Dokumen tidak valid.' });
    }

    if (!signer || !position || position.page == null || position.x == null || position.y == null) {
      return res.status(400).json({ error: 'Informasi penanda tangan dan posisi lengkap (page, x, y) diperlukan.' });
    }

    // Ambil data 'signers' yang ada saat ini dari database
    const [currentDoc] = await db.select({ signers: documents.signers }).from(documents).where(eq(documents.id, docId));

    if (!currentDoc) {
      return res.status(404).json({ error: 'Dokumen tidak ditemukan.' });
    }

    const newSigner = {
      role: signer,
      page: position.page,
      x: position.x,
      y: position.y,
      status: 'pending', // Status untuk penanda tangan ini
    };

    // Tambahkan penanda tangan baru ke array yang sudah ada
    const updatedSigners = Array.isArray(currentDoc.signers) ? [...currentDoc.signers, newSigner] : [newSigner];

    // Lakukan update ke database
    const [updatedDocument] = await db.update(documents).set({
      signers: updatedSigners,
      status: 'pending', // Ubah status utama dokumen menjadi 'pending'
      updatedAt: new Date(),
    }).where(eq(documents.id, docId)).returning();

    return res.status(200).json(updatedDocument);

  } catch (error) {
    console.error(`Error saat menyimpan metadata tanda tangan untuk dokumen ${req.params.id}:`, error);
    return res.status(500).json({ error: 'Terjadi kesalahan internal pada server.' });
  }
});


module.exports = router;

