import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase } from './database';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { lessonRoutes } from './routes/lessons';
import { progressRoutes } from './routes/progress';
import { achievementRoutes } from './routes/achievements';
import { practiceRoutes } from './routes/practice';
import { leaderboardRoutes } from './routes/leaderboard';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize database
initializeDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/practice', practiceRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Rubiks Learn backend is running' });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err: any, req: Request, res: Response) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Rubiks Learn backend running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
