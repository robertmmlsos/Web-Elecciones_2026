
const express = require('express');
const router = express.Router();

// Importar las rutas de cada módulo
const procesoRoutes = require('./proceso.routes');
const candidatoRoutes = require('./candidato.routes');
const propuestaRoutes = require('./propuesta.routes');
const trabajadorRoutes = require('./trabajador.routes');
const sufragioRoutes = require('./sufragio.routes');
const resultadoRoutes = require('./resultado.routes');

// Direcciones principales de la API
router.use('/procesos', procesoRoutes);
router.use('/candidatos', candidatoRoutes);
router.use('/propuestas', propuestaRoutes);
router.use('/trabajadores', trabajadorRoutes);
router.use('/sufragios', sufragioRoutes);
router.use('/resultados', resultadoRoutes);

module.exports = router;
