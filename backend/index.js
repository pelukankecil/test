const express = require('express');
const cors = require('cors');
const path = require('path'); // Impor modul 'path'

const { ensureStorageDirectories } = require('./utils/helpers');

// Impor file rute kita
const documentRoutes = require('./routes/documents');

const app = express();
const port = process.env.PORT || 3000;

// --- Middleware ---
// Mengizinkan permintaan dari domain lain (frontend Anda)
app.use(cors()); 
// Mem-parse body permintaan yang berformat JSON
app.use(express.json()); 
// Mem-parse body dari form (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true })); 

// TAMBAHKAN BARIS INI
// Menyajikan file statis dari direktori /storage/documents
app.use('/documents', express.static(path.join(__dirname, 'storage', 'documents')));


// --- Inisialisasi ---
// Memastikan direktori penyimpanan (`/storage/documents`) siap saat server dimulai
ensureStorageDirectories().catch(console.error);

// --- Pendaftaran Rute ---
// Semua rute yang didefinisikan di dalam `documents.js` akan memiliki awalan `/api/documents`
// Contoh: /upload di documents.js akan menjadi /api/documents/upload
app.use('/api/documents', documentRoutes);

// Rute dasar untuk mengecek apakah server berjalan
app.get('/', (req, res) => {
  res.send('Server Backend dengan Express.js sedang berjalan!');
});

// --- Menjalankan Server ---
app.listen(port, () => {
  console.log(`Server mendengarkan di http://localhost:${port}`);
});

