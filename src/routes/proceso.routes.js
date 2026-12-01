
const express = require('express');
const router = express.Router();

const procesoController = require('../controllers/proceso.controller');

// Rutas para administrar procesos electorales
router.get('/', procesoController.listar);
router.get('/:id', procesoController.obtener);
router.post('/', procesoController.crear);
router.put('/:id', procesoController.actualizar);
router.delete('/:id', procesoController.eliminar);

module.exports = router;
