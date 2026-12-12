
import { Router } from 'express';
import { pool } from '../config/db.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT e.*, s.name AS student_name, c.title AS course_name
      FROM enrollments e
      JOIN students s ON s.id = e.student_id
      JOIN courses c ON c.id = e.course_id
      ORDER BY e.id DESC
    `);

    res.json({ success: true, enrollments: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch enrollments' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { student_id, course_id } = req.body;

    if (!student_id || !course_id) {
      res.status(400).json({
        success: false,
        message: 'Student and course are required'
      });
      return;
    }

    const result = await pool.query(
      `INSERT INTO enrollments (student_id, course_id)
       VALUES ($1, $2) RETURNING *`,
      [student_id, course_id]
    );

    res.status(201).json({ success: true, enrollment: result.rows[0] });
  } catch {
    res.status(500).json({
      success: false,
      message: 'Could not create enrollment. Check student and course IDs.'
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { progress, status } = req.body;

    const result = await pool.query(
      `UPDATE enrollments
       SET progress=$1, status=$2
       WHERE id=$3 RETURNING *`,
      [progress, status, Number(req.params.id)]
    );

    if (!result.rowCount) {
      res.status(404).json({ success: false, message: 'Enrollment not found' });
      return;
    }

    res.json({ success: true, enrollment: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update enrollment' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM enrollments WHERE id=$1 RETURNING id',
      [Number(req.params.id)]
    );

    if (!result.rowCount) {
      res.status(404).json({ success: false, message: 'Enrollment not found' });
      return;
    }

    res.json({ success: true, message: 'Enrollment deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete enrollment' });
  }
});

export default router;
