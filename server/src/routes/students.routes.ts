
import { Router } from 'express';
import { pool } from '../config/db.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM students ORDER BY id DESC'
    );
    res.json({ success: true, students: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch students' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email) {
      res.status(400).json({ success: false, message: 'Name and email are required' });
      return;
    }

    const result = await pool.query(
      'INSERT INTO students (name, email, phone) VALUES ($1, $2, $3) RETURNING *',
      [name, email, phone || null]
    );

    res.status(201).json({ success: true, student: result.rows[0] });
  } catch (error: any) {
    res.status(error.code === '23505' ? 409 : 500).json({
      success: false,
      message: error.code === '23505' ? 'Email already exists' : 'Failed to create student'
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, email, phone, status } = req.body;

    const result = await pool.query(
      `UPDATE students SET name=$1, email=$2, phone=$3, status=$4
       WHERE id=$5 RETURNING *`,
      [name, email, phone || null, status || 'Active', id]
    );

    if (!result.rowCount) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    res.json({ success: true, student: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update student' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM students WHERE id=$1 RETURNING id',
      [Number(req.params.id)]
    );

    if (!result.rowCount) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    res.json({ success: true, message: 'Student deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete student' });
  }
});

export default router;
