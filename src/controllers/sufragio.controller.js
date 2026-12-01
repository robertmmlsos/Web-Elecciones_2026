const db = require('../config/database');

exports.validarDNI = async (req, res) => {
    try {
        const dni = String(req.body.dni || '').trim();
        const procesoId = Number(req.body.proceso_id);
        if (!/^\d{8}$/.test(dni) || !Number.isInteger(procesoId)) {
            return res.status(400).json({ mensaje: 'Ingrese un DNI válido de 8 dígitos y seleccione un proceso.' });
        }

        const [trabajadores] = await db.query(
            'SELECT id, dni, nombres, apellidos FROM trabajadores WHERE dni = ?', [dni]
        );
        if (!trabajadores.length) return res.status(404).json({ mensaje: 'DNI no registrado como trabajador.' });
        const trabajador = trabajadores[0];

        const [procesos] = await db.query(
            `SELECT * FROM procesos
             WHERE id = ? AND estado = 1 AND fecha = CURDATE()
               AND CURTIME() BETWEEN hora_inicio AND hora_fin`, [procesoId]
        );
        if (!procesos.length) return res.status(400).json({ mensaje: 'El proceso no está habilitado o está fuera del horario de votación.' });

        const [inconsistencias] = await db.query(
            `SELECT COUNT(*) AS total
             FROM candidatos c
             JOIN trabajadores t ON t.id = c.trabajador_id
             WHERE c.proceso_id = ?
               AND (LOWER(TRIM(c.nombres)) <> LOWER(TRIM(t.nombres))
                 OR LOWER(TRIM(c.apellidos)) <> LOWER(TRIM(t.apellidos)))`,
            [procesoId]
        );
        if (Number(inconsistencias[0].total) > 0) {
            return res.status(409).json({
                mensaje: 'Este proceso tiene candidatos cuyos nombres no coinciden con los trabajadores vinculados. Corrija las asociaciones antes de habilitar la votación.'
            });
        }

        const [votos] = await db.query(
            'SELECT id FROM votos WHERE proceso_id = ? AND trabajador_id = ?',
            [procesoId, trabajador.id]
        );
        if (votos.length) return res.status(409).json({ mensaje: 'El trabajador ya emitió su voto en este proceso.' });

        const [candidaturas] = await db.query(
            'SELECT id FROM candidatos WHERE proceso_id = ? AND trabajador_id = ?',
            [procesoId, trabajador.id]
        );

        res.json({
            mensaje: 'Trabajador habilitado para votar.',
            trabajador,
            proceso: procesos[0],
            candidato_id: candidaturas.length ? candidaturas[0].id : null
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al validar el DNI.', error: error.message });
    }
};

exports.votar = async (req, res) => {
    let conexion;
    try {
        const dni = String(req.body.dni || '').trim();
        const procesoId = Number(req.body.proceso_id);
        const candidatoId = Number(req.body.candidato_id);

        if (!/^\d{8}$/.test(dni) || !Number.isInteger(procesoId) || !Number.isInteger(candidatoId)) {
            return res.status(400).json({ mensaje: 'Datos de votación incompletos o inválidos.' });
        }

        conexion = await db.getConnection();
        await conexion.beginTransaction();

        const [trabajadores] = await conexion.query(
            'SELECT id FROM trabajadores WHERE dni = ? FOR UPDATE', [dni]
        );
        if (!trabajadores.length) {
            await conexion.rollback();
            return res.status(404).json({ mensaje: 'Trabajador no encontrado.' });
        }
        const trabajadorId = trabajadores[0].id;

        const [procesos] = await conexion.query(
            `SELECT id FROM procesos
             WHERE id = ? AND estado = 1 AND fecha = CURDATE()
               AND CURTIME() BETWEEN hora_inicio AND hora_fin FOR UPDATE`, [procesoId]
        );
        if (!procesos.length) {
            await conexion.rollback();
            return res.status(400).json({ mensaje: 'El proceso no está habilitado para votar.' });
        }

        const [inconsistencias] = await conexion.query(
            `SELECT COUNT(*) AS total
             FROM candidatos c
             JOIN trabajadores t ON t.id = c.trabajador_id
             WHERE c.proceso_id = ?
               AND (LOWER(TRIM(c.nombres)) <> LOWER(TRIM(t.nombres))
                 OR LOWER(TRIM(c.apellidos)) <> LOWER(TRIM(t.apellidos)))`,
            [procesoId]
        );
        if (Number(inconsistencias[0].total) > 0) {
            await conexion.rollback();
            return res.status(409).json({ mensaje: 'No se puede votar: existen candidaturas con identidades sin verificar. Corrija las asociaciones primero.' });
        }

        const [candidatos] = await conexion.query(
            'SELECT id, trabajador_id FROM candidatos WHERE id = ? AND proceso_id = ? FOR UPDATE',
            [candidatoId, procesoId]
        );
        if (!candidatos.length) {
            await conexion.rollback();
            return res.status(400).json({ mensaje: 'El candidato no pertenece a este proceso.' });
        }
        if (Number(candidatos[0].trabajador_id) === Number(trabajadorId)) {
            await conexion.rollback();
            return res.status(403).json({ mensaje: 'No puedes votar por tu propia candidatura.' });
        }

        await conexion.query(
            'INSERT INTO votos (proceso_id, trabajador_id, candidato_id) VALUES (?, ?, ?)',
            [procesoId, trabajadorId, candidatoId]
        );
        await conexion.commit();
        res.status(201).json({ mensaje: 'Voto registrado correctamente. ¡Gracias por participar!' });
    } catch (error) {
        if (conexion) await conexion.rollback();
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'El trabajador ya votó en este proceso.' });
        console.error(error);
        res.status(500).json({ mensaje: 'Error al registrar el voto.', error: error.message });
    } finally {
        if (conexion) conexion.release();
    }
};
