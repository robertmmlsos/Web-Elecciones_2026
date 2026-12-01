
const express = require('express');
const cors = require('cors');
const path = require('path');

// Importar las rutas principales
const routes = require('./routes');

// Crear la aplicación Express
const app = express();

// Permitir solicitudes desde otros orígenes
app.use(cors());

// Permitir recibir datos en formato JSON
app.use(express.json());

// Permitir recibir datos enviados desde formularios
app.use(express.urlencoded({ extended: true }));

// Mostrar los archivos del frontend
app.use(express.static(path.join(__dirname, '../public')));

// Conectar todas las rutas de la API
app.use('/api', routes);

// Ruta principal para comprobar el funcionamiento
app.get('/api', (req, res) => {
    res.json({
        mensaje: 'API del sistema de elecciones SOLPERU funcionando correctamente'
    });
});

// Respuestas legibles para errores de carga de fotografías (Multer).
app.use((error, req, res, next) => {
    if (error && (error.name === 'MulterError' || error.message?.includes('Formato no permitido'))) {
        return res.status(400).json({ mensaje: error.message });
    }
    next(error);
});


// Exportar la aplicación
module.exports = app;
