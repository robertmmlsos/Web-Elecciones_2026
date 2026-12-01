const express = require('express');
const router = express.Router();
const candidatoController = require('../controllers/candidato.controller');
const upload = require('../middleware/upload');

router.get('/', candidatoController.listar);
router.get('/:id', candidatoController.obtener);
router.post('/', upload.single('foto'), candidatoController.crear);
router.put('/:id', upload.single('foto'), candidatoController.actualizar);
router.delete('/:id', candidatoController.eliminar);

module.exports = router;
