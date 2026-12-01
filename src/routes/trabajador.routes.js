
const express = require('express');
const router = express.Router();

const trabajadorController = require('../controllers/trabajador.controller');

// Listar todos los trabajadores
router.get('/', trabajadorController.listar);

// Buscar trabajador por DNI
router.get('/dni/:dni', trabajadorController.buscarDNI);

// Buscar trabajador por ID
router.get('/:id', trabajadorController.obtener);

// Registrar trabajador
router.post('/', trabajadorController.crear);

// Actualizar trabajador
router.put('/:id', trabajadorController.actualizar);

// Eliminar trabajador
router.delete('/:id', trabajadorController.eliminar);

module.exports = router;
