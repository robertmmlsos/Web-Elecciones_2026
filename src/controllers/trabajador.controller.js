
const db = require('../config/database');

// Validacion basica para que tambien sean correctos los datos enviados por API.
function validarTrabajador(datos) {
    datos = datos || {};
    const campos = ['dni', 'apellidos', 'nombres', 'genero', 'fecha_nacimiento', 'tipo_contrato'];
    for (const campo of campos) {
        if (!String(datos[campo] || '').trim()) {
            return 'Complete todos los datos del trabajador.';
        }
    }

    if (!/^\d{8}$/.test(String(datos.dni).trim())) {
        return 'El DNI debe tener exactamente 8 números.';
    }
    if (!['MASCULINO', 'FEMENINO'].includes(datos.genero)) {
        return 'Seleccione un género válido.';
    }
    if (!['DIRECTO', 'TERCERO'].includes(datos.tipo_contrato)) {
        return 'Seleccione un tipo de contrato válido.';
    }

    const fecha = String(datos.fecha_nacimiento);
    const fechaValida = /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
        !Number.isNaN(new Date(fecha + 'T00:00:00').getTime()) &&
        new Date(fecha + 'T00:00:00').toISOString().slice(0, 10) === fecha;
    if (!fechaValida) {
        return 'Ingrese una fecha de nacimiento válida.';
    }
    return null;
}

// Listar todos los trabajadores
exports.listar = async (req, res) => {
    try {
        const [resultado] = await db.query(
            'SELECT * FROM trabajadores ORDER BY id DESC'
        );

        res.json(resultado);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al listar trabajadores',
            error: error.message
        });
    }
};

// Consultar trabajador por ID
exports.obtener = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await db.query(
            'SELECT * FROM trabajadores WHERE id = ?',
            [id]
        );

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: 'Trabajador no encontrado'
            });
        }

        res.json(resultado[0]);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar trabajador',
            error: error.message
        });
    }
};

// Consultar trabajador por DNI
exports.buscarDNI = async (req, res) => {
    try {
        const { dni } = req.params;

        const [resultado] = await db.query(
            'SELECT * FROM trabajadores WHERE dni = ?',
            [dni]
        );

        if (resultado.length === 0) {
            return res.status(404).json({
                mensaje: 'Trabajador no encontrado'
            });
        }

        res.json(resultado[0]);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al buscar trabajador',
            error: error.message
        });
    }
};

// Registrar trabajador
exports.crear = async (req, res) => {
    try {
        const {
            dni,
            apellidos,
            nombres,
            genero,
            fecha_nacimiento,
            tipo_contrato
        } = req.body || {};

        const datosTrabajador = req.body || {};
        const errorValidacion = validarTrabajador(datosTrabajador);
        if (errorValidacion) {
            return res.status(400).json({ mensaje: errorValidacion });
        }

        const [resultado] = await db.query(
            `INSERT INTO trabajadores
            (dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                String(dni).trim(),
                String(apellidos).trim(),
                String(nombres).trim(),
                genero,
                fecha_nacimiento,
                tipo_contrato
            ]
        );

        res.status(201).json({
            mensaje: 'Trabajador registrado correctamente',
            id: resultado.insertId
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                mensaje: 'El DNI ya está registrado'
            });
        }

        res.status(500).json({
            mensaje: 'Error al registrar trabajador',
            error: error.message
        });
    }
};

// Actualizar trabajador
exports.actualizar = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            dni,
            apellidos,
            nombres,
            genero,
            fecha_nacimiento,
            tipo_contrato
        } = req.body || {};

        const datosTrabajador = req.body || {};
        const errorValidacion = validarTrabajador(datosTrabajador);
        if (errorValidacion) {
            return res.status(400).json({ mensaje: errorValidacion });
        }

        if (!/^\d+$/.test(String(id))) {
            return res.status(400).json({ mensaje: 'El identificador del trabajador no es válido.' });
        }

        const [resultado] = await db.query(
            `UPDATE trabajadores SET
            dni = ?,
            apellidos = ?,
            nombres = ?,
            genero = ?,
            fecha_nacimiento = ?,
            tipo_contrato = ?
            WHERE id = ?`,
            [
                String(dni).trim(),
                String(apellidos).trim(),
                String(nombres).trim(),
                genero,
                fecha_nacimiento,
                tipo_contrato,
                id
            ]
        );

        if (resultado.affectedRows === 0) {
            const [trabajador] = await db.query(
                'SELECT id FROM trabajadores WHERE id = ?',
                [id]
            );
            if (trabajador.length === 0) {
                return res.status(404).json({
                    mensaje: 'Trabajador no encontrado'
                });
            }
        }

        res.json({
            mensaje: 'Trabajador actualizado correctamente'
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                mensaje: 'El DNI ya pertenece a otro trabajador'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar trabajador',
            error: error.message
        });
    }
};

// Eliminar trabajador
exports.eliminar = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await db.query(
            'DELETE FROM trabajadores WHERE id = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: 'Trabajador no encontrado'
            });
        }

        res.json({
            mensaje: 'Trabajador eliminado correctamente'
        });
    } catch (error) {
        res.status(500).json({
            mensaje: 'No se pudo eliminar el trabajador. Puede tener votos registrados.',
            error: error.message
        });
    }
};
