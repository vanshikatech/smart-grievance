import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    portal: 'Smart Grievance Civic Redressal Engine',
    version: '1.0.0',
    phase: 'Phase 1 - Citizen Dashboard',
    timestamp: new Date().toISOString()
  });
});

// Main API Router
app.use('/api', apiRouter);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message
  });
});

app.listen(PORT, () => {
  console.log(`======================================================`);
  console.log(` SMART GRIEVANCE BACKEND RUNNING ON http://localhost:${PORT}`);
  console.log(` Civic Triage & Dynamic SLA Engine: ACTIVE`);
  console.log(`======================================================`);
});
