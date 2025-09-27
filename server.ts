import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const pool = require('./db/pool.js');

const app = express();
app.use(cors());
app.use(express.json());

// Endpoint: para sber e estado del servidor
app.get('/health', (_req, res) => res.json({ ok: true }));

// Endpoint: conexión BD
app.get('/health/db', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() AS db, NOW() AS now');
    res.json({
      status: 'ok',
      connectedDb: rows[0].db,
      serverTime: rows[0].now,
    });
  } catch (e: any) {
    res.status(500).json({ status: 'error', msg: e.message });
  }
});


// Crear un nuevo registro en la tabla datos
app.post('/censo', async (req, res) => {
  try {
    const { nombre, edad, sexo, localidad } = req.body;

    if (!nombre || !edad || !sexo || !localidad) {
      return res.status(400).json({ error: 'Faltan campos' });
    }

    const sql = 'INSERT INTO datos (nombre, edad, sexo, localidad) VALUES (?, ?, ?, ?)';
    const [result]: any = await pool.query(sql, [nombre, edad, sexo, localidad]);

    res.status(201).json({
      id: result.insertId,
      nombre,
      edad,
      sexo,
      localidad
    });
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: 'Error al insertar datos' });
  }
});

// Listar todos los registros de la tabla datos
app.get('/censo', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM datos ORDER BY id ASC');
    res.json(rows);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: 'Error al obtener datos' });
  }
});


// Obtener un registro por ID
app.get('/censo/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows]: any = await pool.query('SELECT * FROM datos WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No encontrado' });
    }

    res.json(rows[0]);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: 'Error al obtener el registro' });
  }
});



const port = Number(process.env.PORT || 3000);
app.listen(port, () =>
  console.log(`API running on http://localhost:${port}`)
);
