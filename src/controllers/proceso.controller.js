
// Importar la conexión a MySQL
const db = require('../config/database');

// Listar todos los procesos electorales
exports.listar = async (req, res) => {
    try {
        const [resultado] = await db.query(
            'SELECT * FROM procesos ORDER BY id DESC'
        );

        res.json(resultado);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al listar procesos', error: error.message });
    }
};

// Buscar un proceso por su ID
exports.obtener = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await db.query(
            'SELECT * FROM procesos WHERE id = ?',
            [id]
        );

        if (resultado.length === 0) {
            return res.status(404).json({ mensaje: 'Proceso no encontrado' });
        }

        res.json(resultado[0]);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al consultar el proceso', error: error.message });
    }
};

// Registrar un proceso electoral
exports.crear = async (req, res) => {
    try {
        const { nombre, objetivo, periodo, fecha, hora_inicio, hora_fin, estado } = req.body;

        const [resultado] = await db.query(
            `INSERT INTO procesos
            (nombre, objetivo, periodo, fecha, hora_inicio, hora_fin, estado)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [nombre, objetivo, periodo, fecha, hora_inicio, hora_fin, estado ?? 1]
        );

        res.status(201).json({
            mensaje: 'Proceso registrado correctamente',
            id: resultado.insertId
        });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al registrar el proceso', error: error.message });
    }
};

// Actualizar un proceso
exports.actualizar = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, objetivo, periodo, fecha, hora_inicio, hora_fin, estado } = req.body;

        const [resultado] = await db.query(
            `UPDATE procesos SET
            nombre = ?, objetivo = ?, periodo = ?, fecha = ?,
            hora_inicio = ?, hora_fin = ?, estado = ?
            WHERE id = ?`,
            [nombre, objetivo, periodo, fecha, hora_inicio, hora_fin, estado, id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Proceso no encontrado' });
        }

        res.json({ mensaje: 'Proceso actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al actualizar el proceso', error: error.message });
    }
};

// Eliminar un proceso
exports.eliminar = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await db.query(
            'DELETE FROM procesos WHERE id = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'Proceso no encontrado' });
        }

        res.json({ mensaje: 'Proceso eliminado correctamente' });
    } catch (error) {
        res.status(500).json({
            mensaje: 'No se pudo eliminar el proceso. Puede tener candidatos o votos relacionados.',
            error: error.message
        });
    }
};
