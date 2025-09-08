import { Hono } from 'hono';
import { writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import * as path from 'node:path';
import { titleFromFilename } from '../helpers.js';

// Buat instance Hono baru khusus untuk rute ini
const documentsRouter = new Hono();

/**
 * ENDPOINT: POST /documents/upload
 * Logika ini sama seperti sebelumnya, namun path-nya sekarang relatif.
 * Path lengkap ('/documents/upload') akan ditentukan di index.js
 */
documentsRouter.post('/upload', async (c) => {
  try {
    const formData = await c.req.formData();

    const files = formData.getAll('documentFiles').filter((v) => v instanceof File);
    if (files.length === 0) {
        const fallbackFiles = formData.getAll('documentFiles[]').filter((v) => v instanceof File);
        if (fallbackFiles.length > 0) {
            files.push(...fallbackFiles);
        }
    }

    if (files.length === 0) {
      return c.json({ error: 'documentFiles is required and must contain at least one file.' }, 400);
    }

    const titles = formData.getAll('titles').map(String);

    const uploaded = [];
    const failed = [];
    const uploadBatchId = `batch_${randomUUID()}`;
    let idCounter = Date.now(); 

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const title = titles[i] || titleFromFilename(file.name);

      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      if (!isPdf) {
        failed.push({ filename: file.name, reason: 'Unsupported media type. Only PDF is allowed.' });
        continue;
      }

      try {
        const uniqueFilename = `${Date.now()}-${file.name}`;
        // Logika path.join() tetap sama setelah import diperbaiki
        const filePath = path.join('./storage/documents', uniqueFilename);
        const fileBuffer = await file.arrayBuffer();
        await writeFile(filePath, Buffer.from(fileBuffer));

        uploaded.push({
          id: idCounter++,
          title: title,
          filename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          createdAt: new Date().toISOString(),
        });

      } catch (saveError) {
        console.error(`Failed to save file ${file.name}:`, saveError);
        failed.push({ filename: file.name, reason: 'Failed to save file on server.' });
      }
    }

    return c.json(
      {
        uploadBatchId,
        uploaded,
        failed,
      },
      201
    );

  } catch (e) {
    console.error('Error processing upload:', e);
    return c.json({ error: 'Bad Request or server processing error.' }, 400);
  }
});

// Anda bisa menambahkan rute lain di sini, contoh:
// documentsRouter.get('/', (c) => c.json({ message: 'List of all documents' }));
// documentsRouter.get('/:id', (c) => c.json({ message: `Details for document ${c.req.param('id')}` }));

// Ekspor router agar bisa diimpor di file utama
export default documentsRouter;

