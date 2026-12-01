const db = require("../config/database");

// Listar propuestas y mostrar el nombre del candidato
exports.listar = async (req, res) => {
  try {
    const [resultado] = await db.query(
      `SELECT pr.*, c.nombres, c.apellidos, c.slogan
             FROM propuestas pr
             INNER JOIN candidatos c ON pr.candidato_id = c.id
             ORDER BY pr.id DESC`,
    );

    res.json(resultado);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al listar propuestas",
      error: error.message,
    });
  }
};

// Consultar una propuesta por su ID
exports.obtener = async (req, res) => {
  try {
    const { id } = req.params;

    const [resultado] = await db.query(
      "SELECT * FROM propuestas WHERE id = ?",
      [id],
    );

    if (resultado.length === 0) {
      return res.status(404).json({
        mensaje: "Propuesta no encontrada",
      });
    }

    res.json(resultado[0]);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al consultar propuesta",
      error: error.message,
    });
  }
};

// Consultar propuestas de un candidato
exports.listarPorCandidato = async (req, res) => {
  try {
    const { candidato_id } = req.params;

    const [resultado] = await db.query(
      "SELECT * FROM propuestas WHERE candidato_id = ?",
      [candidato_id],
    );

    res.json(resultado);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al consultar propuestas",
      error: error.message,
    });
  }
};

// Registrar una propuesta
exports.crear = async (req, res) => {
  try {
    const { candidato_id, descripcion } = req.body;

    const [resultado] = await db.query(
      `INSERT INTO propuestas (candidato_id, descripcion)
             VALUES (?, ?)`,
      [candidato_id, descripcion],
    );

    res.status(201).json({
      mensaje: "Propuesta registrada correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al registrar propuesta",
      error: error.message,
    });
  }
};

// Actualizar propuesta
exports.actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const { descripcion } = req.body;

    const [resultado] = await db.query(
      "UPDATE propuestas SET descripcion = ? WHERE id = ?",
      [descripcion, id],
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Propuesta no encontrada",
      });
    }

    res.json({
      mensaje: "Propuesta actualizada correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al actualizar propuesta",
      error: error.message,
    });
  }
};

// Eliminar propuesta
exports.eliminar = async (req, res) => {
  try {
    const { id } = req.params;

    const [resultado] = await db.query("DELETE FROM propuestas WHERE id = ?", [
      id,
    ]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Propuesta no encontrada",
      });
    }

    res.json({
      mensaje: "Propuesta eliminada correctamente",
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al eliminar propuesta",
      error: error.message,
    });
  }
};
