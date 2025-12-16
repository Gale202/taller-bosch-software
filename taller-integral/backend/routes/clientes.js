const express = require('express');
const router = express.Router();
// Importamos nuestro pool de conexión
const db = require('../db');

// --- RUTAS CRUD PARA CLIENTES ---

// GET /api/clientes/ (Obtener TODOS los clientes)
router.get('/', async (req, res) => {
    try {
        // Consultamos a la BD
        const { rows } = await db.query('SELECT * FROM clientes ORDER BY id ASC');
        // Respondemos con los resultados en formato JSON
        res.json(rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// GET /api/clientes/:id (Obtener UN cliente por ID)
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params; // Obtenemos el ID de la URL
        const { rows } = await db.query('SELECT * FROM clientes WHERE id = $1', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Cliente no encontrado' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// POST /api/clientes/ (Crear un NUEVO cliente)
router.post('/', async (req, res) => {
    try {
        // Obtenemos los datos del "body" de la petición
        const { nombre, apellido, telefono, email, cuit_dni, domicilio } = req.body;

        // Validamos que los campos obligatorios existan
        if (!nombre || !apellido || !cuit_dni) {
             return res.status(400).json({ message: 'Nombre, apellido y cuit_dni son obligatorios' });
        }

        const { rows } = await db.query(
            'INSERT INTO clientes (nombre, apellido, telefono, email, cuit_dni, domicilio) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [nombre, apellido, telefono, email, cuit_dni, domicilio]
        );

        // Respondemos con el cliente recién creado (estado 201 = Creado)
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err.message);
        // Manejar error de duplicado (ej: email o cuit_dni)
        if (err.code === '23505') { // Código de error 'unique_violation' de PostgreSQL
            return res.status(409).json({ message: 'Error: El email o CUIT/DNI ya existe', field: err.constraint });
        }
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// PUT /api/clientes/:id (Actualizar un cliente existente)
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, apellido, telefono, email, cuit_dni, domicilio } = req.body;

        if (!nombre || !apellido || !cuit_dni) {
            return res.status(400).json({ message: 'Nombre, apellido y cuit_dni son obligatorios' });
       }

        const { rows } = await db.query(
            'UPDATE clientes SET nombre = $1, apellido = $2, telefono = $3, email = $4, cuit_dni = $5, domicilio = $6 WHERE id = $7 RETURNING *',
            [nombre, apellido, telefono, email, cuit_dni, domicilio, id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Cliente no encontrado' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err.message);
        if (err.code === '23505') { 
            return res.status(409).json({ message: 'Error: El email o CUIT/DNI ya existe', field: err.constraint });
        }
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// DELETE /api/clientes/:id (Eliminar un cliente)
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // 'DELETE' no devuelve filas por defecto, por eso usamos 'RETURNING *'
        const { rows } = await db.query('DELETE FROM clientes WHERE id = $1 RETURNING *', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Cliente no encontrado' });
        }
        
        // Respondemos con un mensaje de éxito (204 = No Content)
        // Opcional: puedes responder con el objeto eliminado (como hacemos aquí)
        res.json({ message: 'Cliente eliminado exitosamente', cliente: rows[0] });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});


// Exportamos el router para usarlo en index.js
module.exports = router;
