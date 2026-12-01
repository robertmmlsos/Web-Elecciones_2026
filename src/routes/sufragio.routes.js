
const express = require('express');
const router = express.Router();

const sufragioController = require('../controllers/sufragio.controller');

// Validar DNI antes de votar
router.post('/validar', sufragioController.validarDNI);

// Registrar el voto del trabajador
router.post('/votar', sufragioController.votar);

module.exports = router;
