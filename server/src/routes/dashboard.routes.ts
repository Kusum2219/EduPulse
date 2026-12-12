
import { Router } from 'express';
import { pool } from '../config/db.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM students) AS total_students,
        (SELECT COUNT(*) FROM leads) AS total_leads,
        (SELECT COUNT(*) FROM courses) AS total_courses,
        (SELECT COUNT(*) FROM enrollments) AS total_enrollments,
        (SELECT COUNT(*) FROM leads WHERE status = 'Converted') AS converted_leads,
        (SELECT COUNT(*) FROM enrollments WHERE status = 'Completed') AS completed_enrollments,
        (SELECT COALESCE(ROUND(AVG(progress)), 0) FROM enrollments) AS avg_progress
    `);

    const recentEnrollments = await pool.query(`
      SELECT
        e.id,
        s.name AS student_name,
        c.title AS course_name,
        e.progress,
        e.status
      FROM enrollments e
      JOIN students s ON s.id = e.student_id
      JOIN courses c ON c.id = e.course_id
      ORDER BY e.enrolled_at DESC
      LIMIT 5
    `);

    res.json({
      success: true,
      stats: result.rows[0],
      recentEnrollments: recentEnrollments.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Dashboard data could not be loaded'
    });
  }
});

export default router;
