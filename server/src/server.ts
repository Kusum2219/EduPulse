
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testDatabase } from './config/db.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import studentsRoutes from './routes/students.routes.js';
import leadsRoutes from './routes/leads.routes.js';
import coursesRoutes from './routes/courses.routes.js';
import enrollmentsRoutes from './routes/enrollments.routes.js';

dotenv.config();

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
}));

app.use(express.json());
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/enrollments', enrollmentsRoutes);

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'EduPulse API is running',
  });
});

app.get('/api/health/db', async (_req, res) => {
  try {
    const result = await testDatabase();

    res.json({
      success: true,
      message: 'PostgreSQL connected successfully',
      serverTime: result.server_time,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: 'Database connection failed',
    });
  }
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`EduPulse server running at http://localhost:${PORT}`);
});