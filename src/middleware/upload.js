const multer = require('multer');
const path = require('path');
const fs = require('fs');

const carpeta = path.join(__dirname, '../../public/uploads/candidatos');
fs.mkdirSync(carpeta, { recursive: true });

const extensiones = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const mimePermitidos = new Set(['image/jpeg', 'image/png', 'image/webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, carpeta),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `candidato-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

module.exports = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (extensiones.has(ext) && mimePermitidos.has(file.mimetype)) return cb(null, true);
    cb(new Error('Formato no permitido. Use JPG, JPEG, PNG o WEBP.'));
  }
});
