
const db = require('../config/database');

// Listar resultados de un proceso electoral
exports.listar = async (req, res) => {
    try {
        const { proceso_id } = req.params;

        const [resultado] = await db.query(
            `SELECT
                c.id AS candidato_id,
                c.nombres,
                c.apellidos,
                c.slogan,
                COUNT(v.id) AS total_votos
             FROM candidatos c
             LEFT JOIN votos v
                ON c.id = v.candidato_id
                AND c.proceso_id = v.proceso_id
             WHERE c.proceso_id = ?
             GROUP BY c.id, c.nombres, c.apellidos, c.slogan
             ORDER BY total_votos DESC`,
            [proceso_id]
        );

        res.json(resultado);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener resultados', error: error.message });
    }
};
