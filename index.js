const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');
const crearTablas = require('./init');

const app = express();
crearTablas()

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/especialidades', (req, res) => {
  db.query('SELECT * FROM especialidades', (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener especialidades' });
    res.json(results);
  });
});

app.post('/api/citas', (req, res) => {
  const { paciente_nombre, paciente_correo, doctor, especialidad_id, fecha_cita, motivo } = req.body;

  if (!paciente_nombre || !paciente_correo || !doctor || !especialidad_id || !fecha_cita) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }

  const sql = `INSERT INTO citas 
    (paciente_nombre, paciente_correo, doctor, especialidad_id, fecha_cita, motivo) 
    VALUES (?, ?, ?, ?, ?, ?)`;

  db.query(sql, [paciente_nombre, paciente_correo, doctor, especialidad_id, fecha_cita, motivo], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error al crear la cita' });
    res.status(201).json({ mensaje: 'Cita creada exitosamente', id: result.insertId });
  });
});

app.get('/api/citas', (req, res) => {
  const sql = `
    SELECT c.*, e.nombre as especialidad_nombre 
    FROM citas c
    INNER JOIN especialidades e ON c.especialidad_id = e.id
    ORDER BY c.fecha_cita ASC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener citas' });
    res.json(results);
  });
});
app.delete('/api/citas/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM citas WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error al eliminar la cita' });
    res.json({ mensaje: 'Cita eliminada correctamente' });
  });
});

// PUT /api/citas/:id - Editar una cita
app.put('/api/citas/:id', (req, res) => {
  const { id } = req.params;
  const { paciente_nombre, paciente_correo, doctor, especialidad_id, fecha_cita, motivo } = req.body;

  const sql = `UPDATE citas 
    SET paciente_nombre=?, paciente_correo=?, doctor=?, 
        especialidad_id=?, fecha_cita=?, motivo=?
    WHERE id=?`;

  db.query(sql, [paciente_nombre, paciente_correo, doctor, especialidad_id, fecha_cita, motivo, id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error al actualizar la cita' });
    res.json({ mensaje: 'Cita actualizada correctamente' });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});