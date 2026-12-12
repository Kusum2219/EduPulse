
import { Router } from 'express';
import { pool } from '../config/db.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM courses ORDER BY id DESC'
    );
    res.json({ success: true, courses: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch courses' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, category, duration_weeks, fee } = req.body;

    if (!title || fee === undefined) {
      res.status(400).json({ success: false, message: 'Title and fee are required' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO courses (title, category, duration_weeks, fee)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [title, category || null, duration_weeks || 4, fee]
    );

    res.status(201).json({ success: true, course: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to create course' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, category, duration_weeks, fee } = req.body;

    const result = await pool.query(
      `UPDATE courses
       SET title=$1, category=$2, duration_weeks=$3, fee=$4
       WHERE id=$5 RETURNING *`,
      [title, category || null, duration_weeks || 4, fee, Number(req.params.id)]
    );

    if (!result.rowCount) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    res.json({ success: true, course: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update course' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM courses WHERE id=$1 RETURNING id',
      [Number(req.params.id)]
    );

    if (!result.rowCount) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    res.json({ success: true, message: 'Course deleted' });
  } catch {
    res.status(500).json({
      success: false,
      message: 'Cannot delete course if enrollments still reference it'
    });
  }
});

export default router;
