import { Router, Request, Response } from 'express';

export const practiceRoutes = Router();

practiceRoutes.post('/sessions', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Practice session saved' });
});

practiceRoutes.get('/sessions', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Get practice sessions' });
});
