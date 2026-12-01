
const express = require('express');
const router = express.Router();

const resultadoController = require('../controllers/resultado.controller');

// Consultar resultados de un proceso electoral
router.get('/:proceso_id', resultadoController.listar);

module.exports = router;
