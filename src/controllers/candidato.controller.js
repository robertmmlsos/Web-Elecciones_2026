const db = require('../config/database');
const fs = require('fs');
const path = require('path');
const MIN_PROPUESTAS = 3;
const MAX_CANDIDATOS = 5;

function eliminarFotoAnterior(foto) {
    if (!foto || !foto.startsWith('/uploads/candidatos/')) return;
    const archivo = path.join(__dirname, '../../public', foto.replace(/^\//, ''));
    fs.unlink(archivo, error => {
        if (error && error.code !== 'ENOENT') {
            console.error('No se pudo eliminar la fotografía:', error.message);
        }
    });
}

function descartarFotoSubida(archivo) {
    if (archivo) eliminarFotoAnterior(`/uploads/candidatos/${archivo.filename}`);
}

function leerPropuestas(valor) {
    if (valor === undefined) return null;
    const lista = Array.isArray(valor) ? valor : [valor];
    return lista.map(item => String(item || '').trim()).filter(Boolean);
}

// Listado de candidatos: los nombres se obtienen del trabajador vinculado.
exports.listar = async (_req, res) => {
    try {
        const [resultado] = await db.query(
            `SELECT c.id, c.proceso_id, c.trabajador_id,
                    c.nombres AS nombres_candidatura_guardados,
                    c.apellidos AS apellidos_candidatura_guardados,
                    t.nombres, t.apellidos, t.dni,
                    c.slogan, c.foto, p.nombre AS proceso,
                    CASE WHEN LOWER(TRIM(c.nombres)) = LOWER(TRIM(t.nombres))
                               AND LOWER(TRIM(c.apellidos)) = LOWER(TRIM(t.apellidos))
                         THEN 1 ELSE 0 END AS identidad_coincide
             FROM candidatos c
             INNER JOIN trabajadores t ON t.id = c.trabajador_id
             INNER JOIN procesos p ON p.id = c.proceso_id
             ORDER BY c.proceso_id, c.id`
        );
        res.json(resultado);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al listar candidatos', error: error.message });
    }
};

exports.obtener = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT c.*, t.dni, t.nombres AS trabajador_nombres,
                    t.apellidos AS trabajador_apellidos
             FROM candidatos c
             JOIN trabajadores t ON t.id = c.trabajador_id
             WHERE c.id = ?`, [req.params.id]
        );
        if (!rows.length) return res.status(404).json({ mensaje: 'Candidato no encontrado' });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al consultar candidato', error: error.message });
    }
};

// Registra la candidatura desde un trabajador existente.
// Los nombres/apellidos nunca se reciben del navegador: se leen de trabajadores.
exports.crear = async (req, res) => {
    let conexion;
    try {
        const datos = req.body || {};
        const procesoId = Number(datos.proceso_id);
        const trabajadorId = Number(datos.trabajador_id);
        const slogan = String(datos.slogan || '').trim();
        const propuestas = leerPropuestas(datos.propuestas);

        if (!Number.isInteger(procesoId) || procesoId < 1 ||
            !Number.isInteger(trabajadorId) || trabajadorId < 1 || !slogan || slogan.length > 150) {
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'Seleccione proceso y trabajador, e ingrese un eslogan de hasta 150 caracteres.' });
        }
        if (!propuestas || propuestas.length < MIN_PROPUESTAS) {
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'Registre al menos tres propuestas para el candidato.' });
        }
        if (propuestas.some(descripcion => descripcion.length > 255)) {
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'Cada propuesta debe tener como máximo 255 caracteres.' });
        }

        const foto = req.file ? `/uploads/candidatos/${req.file.filename}` : null;
        conexion = await db.getConnection();
        await conexion.beginTransaction();

        // Bloquear el proceso hace que el límite también se respete con altas simultáneas.
        const [procesos] = await conexion.query(
            'SELECT id FROM procesos WHERE id = ? FOR UPDATE', [procesoId]
        );
        if (!procesos.length) {
            await conexion.rollback();
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'El proceso seleccionado no existe.' });
        }

        const [trabajadores] = await conexion.query(
            'SELECT id FROM trabajadores WHERE id = ? FOR UPDATE', [trabajadorId]
        );
        if (!trabajadores.length) {
            await conexion.rollback();
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'El trabajador seleccionado no existe.' });
        }

        const [cantidad] = await conexion.query(
            'SELECT COUNT(*) AS total FROM candidatos WHERE proceso_id = ?', [procesoId]
        );
        if (Number(cantidad[0].total) >= MAX_CANDIDATOS) {
            await conexion.rollback();
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'El proceso ya tiene el máximo de cinco candidatos.' });
        }

        const [insert] = await conexion.query(
            `INSERT INTO candidatos (proceso_id, trabajador_id, nombres, apellidos, slogan, foto)
             SELECT ?, id, nombres, apellidos, ?, ? FROM trabajadores WHERE id = ?`,
            [procesoId, slogan, foto, trabajadorId]
        );
        for (const descripcion of propuestas) {
            await conexion.query(
                'INSERT INTO propuestas (candidato_id, descripcion) VALUES (?, ?)',
                [insert.insertId, descripcion]
            );
        }
        await conexion.commit();
        res.status(201).json({ mensaje: 'Candidato registrado vinculado al trabajador seleccionado.', id: insert.insertId });
    } catch (error) {
        if (conexion) await conexion.rollback();
        descartarFotoSubida(req.file);
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Este trabajador ya está inscrito como candidato en ese proceso.' });
        res.status(500).json({ mensaje: 'Error al registrar candidato', error: error.message });
    } finally {
        if (conexion) conexion.release();
    }
};

// La identidad se fija al crear la candidatura; aqui solo se editan sus datos publicos.
exports.actualizar = async (req, res) => {
    let conexion;
    try {
        const id = Number(req.params.id);
        const datos = req.body || {};
        const trabajadorId = Number(datos.trabajador_id);
        const slogan = String(datos.slogan || '').trim();
        const propuestas = leerPropuestas(datos.propuestas);
        if (!Number.isInteger(id) || id < 1 ||
            !Number.isInteger(trabajadorId) || trabajadorId < 1 || !slogan || slogan.length > 150) {
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'Seleccione un trabajador e ingrese un eslogan de hasta 150 caracteres.' });
        }
        if (propuestas && propuestas.length < MIN_PROPUESTAS) {
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'Registre al menos tres propuestas para el candidato.' });
        }
        if (propuestas && propuestas.some(descripcion => descripcion.length > 255)) {
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'Cada propuesta debe tener como máximo 255 caracteres.' });
        }

        conexion = await db.getConnection();
        await conexion.beginTransaction();
        const [actual] = await conexion.query(
            'SELECT id, proceso_id, trabajador_id, foto FROM candidatos WHERE id = ? FOR UPDATE', [id]
        );
        if (!actual.length) {
            await conexion.rollback();
            descartarFotoSubida(req.file);
            return res.status(404).json({ mensaje: 'Candidato no encontrado' });
        }
        if (Number(actual[0].trabajador_id) !== trabajadorId) {
            await conexion.rollback();
            descartarFotoSubida(req.file);
            return res.status(409).json({
                mensaje: 'No se puede cambiar el DNI asociado a una candidatura existente.'
            });
        }

        const [trabajadores] = await conexion.query(
            'SELECT id, nombres, apellidos FROM trabajadores WHERE id = ? FOR UPDATE',
            [trabajadorId]
        );
        if (!trabajadores.length) {
            await conexion.rollback();
            descartarFotoSubida(req.file);
            return res.status(400).json({ mensaje: 'El trabajador seleccionado no existe.' });
        }
        const [duplicado] = await conexion.query(
            `SELECT id FROM candidatos
             WHERE proceso_id = ? AND trabajador_id = ? AND id <> ?`,
            [actual[0].proceso_id, trabajadorId, id]
        );
        if (duplicado.length) {
            await conexion.rollback();
            descartarFotoSubida(req.file);
            return res.status(409).json({ mensaje: 'Ese trabajador ya es candidato en este proceso.' });
        }

        const foto = req.file ? `/uploads/candidatos/${req.file.filename}` : actual[0].foto;
        await conexion.query(
            `UPDATE candidatos c
             SET c.trabajador_id = ?,
                 c.nombres = ?,
                 c.apellidos = ?,
                 c.slogan = ?,
                 c.foto = ?
             WHERE c.id = ?`,
            [trabajadorId, trabajadores[0].nombres, trabajadores[0].apellidos, slogan, foto, id]
        );
        if (propuestas) {
            await conexion.query('DELETE FROM propuestas WHERE candidato_id = ?', [id]);
            for (const descripcion of propuestas) {
                await conexion.query(
                    'INSERT INTO propuestas (candidato_id, descripcion) VALUES (?, ?)',
                    [id, descripcion]
                );
            }
        }
        await conexion.commit();
        if (req.file) eliminarFotoAnterior(actual[0].foto);
        res.json({ mensaje: 'Candidato actualizado con los datos del trabajador seleccionado.' });
    } catch (error) {
        if (conexion) await conexion.rollback();
        descartarFotoSubida(req.file);
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ mensaje: 'Ese trabajador ya es candidato en este proceso.' });
        res.status(500).json({ mensaje: 'Error al actualizar candidato', error: error.message });
    } finally {
        if (conexion) conexion.release();
    }
};

exports.eliminar = async (req, res) => {
    let conexion;
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({ mensaje: 'El identificador del candidato no es válido.' });
        }

        conexion = await db.getConnection();
        await conexion.beginTransaction();
        const [rows] = await conexion.query(
            'SELECT id, foto FROM candidatos WHERE id = ? FOR UPDATE', [id]
        );
        if (!rows.length) {
            await conexion.rollback();
            return res.status(404).json({ mensaje: 'Candidato no encontrado' });
        }

        const [votos] = await conexion.query(
            'SELECT COUNT(*) AS total FROM votos WHERE candidato_id = ?', [id]
        );
        if (Number(votos[0].total) > 0) {
            await conexion.rollback();
            return res.status(409).json({
                mensaje: 'No se puede eliminar: el candidato ya tiene votos registrados.'
            });
        }

        await conexion.query('DELETE FROM propuestas WHERE candidato_id = ?', [id]);
        await conexion.query('DELETE FROM candidatos WHERE id = ?', [id]);
        await conexion.commit();
        eliminarFotoAnterior(rows[0].foto);
        res.json({ mensaje: 'Candidato eliminado correctamente' });
    } catch (error) {
        if (conexion) await conexion.rollback();
        res.status(500).json({ mensaje: 'No se pudo eliminar. Puede tener propuestas o votos relacionados.', error: error.message });
    } finally {
        if (conexion) conexion.release();
    }
};
