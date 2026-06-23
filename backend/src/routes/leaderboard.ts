import { Router, Request, Response } from 'express';

export const leaderboardRoutes = Router();

leaderboardRoutes.get('/', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Get leaderboard' });
});

leaderboardRoutes.get('/rank/:userId', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Get user rank', userId: req.params.userId });
});
