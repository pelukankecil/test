const fs = require('fs/promises');
const path = require('path');

/**
 * Memastikan direktori penyimpanan ada. Jika tidak, maka akan dibuat.
 */
async function ensureStorageDirectories() {
  // Path relatif dari root folder backend
  const storagePath = path.join(__dirname, '..', 'storage', 'documents');
  try {
    await fs.access(storagePath);
  } catch (error) {
    // Jika direktori tidak ada, buat secara rekursif
    console.log('Creating storage directory:', storagePath);
    await fs.mkdir(storagePath, { recursive: true });
  }
}

/**
 * Membuat judul dari nama file jika tidak disediakan.
 * Contoh: 'kontrak-penting-2025.pdf' -> 'Kontrak Penting 2025'
 * @param {string} filename - Nama file.
 * @returns {string} Judul yang diformat.
 */
function titleFromFilename(filename) {
  return path
    .basename(filename, path.extname(filename)) // Hapus ekstensi
    .replace(/[-_]/g, ' ') // Ganti tanda hubung/underscore dengan spasi
    .replace(/\b\w/g, (char) => char.toUpperCase()); // Kapitalisasi setiap kata
}

module.exports = {
  ensureStorageDirectories,
  titleFromFilename,
};

