const express = require("express");
const router = express.Router();

const propuestaController = require("../controllers/propuesta.controller");

// Listar todas las propuestas
router.get("/", propuestaController.listar);

// Listar propuestas de un candidato específico
router.get("/candidato/:candidato_id", propuestaController.listarPorCandidato);

// Consultar una propuesta por su ID
router.get("/:id", propuestaController.obtener);

// Registrar propuesta
router.post("/", propuestaController.crear);

// Actualizar propuesta
router.put("/:id", propuestaController.actualizar);

// Eliminar propuesta
router.delete("/:id", propuestaController.eliminar);

module.exports = router;
