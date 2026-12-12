
import { Router } from 'express';
import { pool } from '../config/db.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM leads ORDER BY id DESC'
    );
    res.json({ success: true, leads: result.rows });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch leads' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, source } = req.body;

    if (!name) {
      res.status(400).json({ success: false, message: 'Name is required' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO leads (name, email, phone, source)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, email || null, phone || null, source || 'Other']
    );

    res.status(201).json({ success: true, lead: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to create lead' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, email, phone, source, status } = req.body;

    const result = await pool.query(
      `UPDATE leads SET name=$1, email=$2, phone=$3, source=$4, status=$5
       WHERE id=$6 RETURNING *`,
      [name, email || null, phone || null, source || 'Other',
       status || 'New', Number(req.params.id)]
    );

    if (!result.rowCount) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    res.json({ success: true, lead: result.rows[0] });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update lead' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM leads WHERE id=$1 RETURNING id',
      [Number(req.params.id)]
    );

    if (!result.rowCount) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    res.json({ success: true, message: 'Lead deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete lead' });
  }
});

export default router;
