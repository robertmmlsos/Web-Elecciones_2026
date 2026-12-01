require('dotenv').config();
const app = require('./app');
const db = require('./config/database');

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    // Verifica la conexión antes de iniciar el servidor web.
    const conexion = await db.getConnection();
    await conexion.ping();
    conexion.release();

    app.listen(PORT, () => {
      console.log(`Servidor iniciado en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo conectar con MySQL. Verifique XAMPP y el archivo .env.');
    console.error(error.message);
    process.exit(1);
  }
}

iniciarServidor();
