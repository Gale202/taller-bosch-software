// --- 1. Importar Dependencias ---
require('dotenv').config(); // Carga las variables de entorno desde .env
const express = require('express');
const cors = require('cors');
// Por ahora no importamos la BD, solo probamos el servidor
// const pool = require('./db'); 

// --- 2. Configuración Inicial ---
const app = express();
const PORT = process.env.PORT || 3001; // Usa el puerto de .env o 3001 por defecto

// --- 3. Middlewares ---
// Habilita CORS para permitir que tu frontend haga peticiones
app.use(cors());
// Habilita el parseo de JSON en el body de las peticiones (para POST y PUT)
app.use(express.json()); 

// --- 4. Rutas (Endpoints) ---

// Ruta de prueba para verificar que el servidor funciona
app.get('/', (req, res) => {
    res.json({ message: '¡API del Taller Conectada y Funcionando!' });
});

// Más adelante aquí pondremos las rutas de la API
// Ejemplo:
app.use('/api/clientes', require('./routes/clientes'));
app.use('/api/vehiculos', require('./routes/vehiculos'));


// --- 5. Iniciar el Servidor ---
app.listen(PORT, () => {
    console.log(`Servidor corriendo exitosamente en http://localhost:${PORT}`);
});
