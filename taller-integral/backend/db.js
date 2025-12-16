// Importar el paquete 'pg'
const { Pool } = require('pg');
// Cargar las variables de entorno (ya lo hicimos en index.js, pero es bueno tenerlo aquí también)
require('dotenv').config();

// Crear un "Pool" de conexiones.
// Un pool gestiona múltiples conexiones a la BD para que no tengamos que abrir y cerrar una por cada consulta.
// Lee la configuración directamente desde las variables de entorno (gracias a dotenv)
// PGHOST=localhost
// PGUSER=postgres
// PGPASSWORD=tu_contraseña
// PGDATABASE=taller_db
// PGPORT=5432
const pool = new Pool({
  // No es necesario pasar los argumentos si usan los nombres por defecto (como arriba)
  // pero lo hacemos para ser explícitos:
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Exportamos una función 'query' que usaremos en nuestras rutas.
// Esto nos permite centralizar la lógica de conexión.
module.exports = {
  query: (text, params) => pool.query(text, params),
};
