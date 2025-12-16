const express = require('express');
const router = express.Router();
const db = require('../db');

// --- RUTAS CRUD PARA VEHICULOS ---
// Nota: Estas rutas son para gestionar vehículos directamente.
// Más adelante, añadiremos una ruta en 'clientes.js' para obtener vehículos POR cliente.

// GET /api/vehiculos/ (Obtener TODOS los vehículos)
// Vamos a unirlos con la info del cliente para que sea más útil
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT v.*, c.nombre, c.apellido 
            FROM vehiculos v
            JOIN clientes c ON v.cliente_id = c.id
            ORDER BY v.id ASC
        `;
        const { rows } = await db.query(query);
        res.json(rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// GET /api/vehiculos/:id (Obtener UN vehículo por ID)
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { rows } = await db.query('SELECT * FROM vehiculos WHERE id = $1', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Vehículo no encontrado' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// POST /api/vehiculos/ (Crear un NUEVO vehículo)
router.post('/', async (req, res) => {
    try {
        // Un vehículo DEBE tener un cliente_id
        const { cliente_id, patente, marca, modelo, anio, vin } = req.body;

        if (!cliente_id || !patente || !marca || !modelo) {
             return res.status(400).json({ message: 'cliente_id, patente, marca y modelo son obligatorios' });
        }

        // Verificamos si el cliente_id existe (Buena práctica)
        const clienteCheck = await db.query('SELECT * FROM clientes WHERE id = $1', [cliente_id]);
        if (clienteCheck.rows.length === 0) {
            return res.status(404).json({ message: 'Error: El cliente_id proporcionado no existe' });
        }

        const { rows } = await db.query(
            'INSERT INTO vehiculos (cliente_id, patente, marca, modelo, anio, vin) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [cliente_id, patente, marca, modelo, anio, vin]
        );

        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err.message);
        // Manejar patente duplicada
        if (err.code === '23505') { 
            return res.status(409).json({ message: 'Error: La patente ya existe', field: err.constraint });
        }
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// PUT /api/vehiculos/:id (Actualizar un vehículo)
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // No permitimos cambiar el 'cliente_id' de un vehículo, 
        // ya que eso se manejaría de otra forma (ej: "transferencia").
        // Si quisieras permitirlo, solo añádelo a la lista.
        const { patente, marca, modelo, anio, vin } = req.body;

        if (!patente || !marca || !modelo) {
            return res.status(400).json({ message: 'Patente, marca y modelo son obligatorios' });
       }

        const { rows } = await db.query(
            'UPDATE vehiculos SET patente = $1, marca = $2, modelo = $3, anio = $4, vin = $5 WHERE id = $6 RETURNING *',
            [patente, marca, modelo, anio, vin, id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Vehículo no encontrado' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err.message);
        if (err.code === '23505') { 
            return res.status(409).json({ message: 'Error: La patente ya existe', field: err.constraint });
        }
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// DELETE /api/vehiculos/:id (Eliminar un vehículo)
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { rows } = await db.query('DELETE FROM vehiculos WHERE id = $1 RETURNING *', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Vehículo no encontrado' });
        }
        
        res.json({ message: 'Vehículo eliminado exitosamente', vehiculo: rows[0] });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

module.exports = router;
