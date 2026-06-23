import { Router, Request, Response } from 'express';

export const progressRoutes = Router();

progressRoutes.get('/lessons', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Get lesson progress' });
});

progressRoutes.post('/lessons', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Save lesson progress' });
});
