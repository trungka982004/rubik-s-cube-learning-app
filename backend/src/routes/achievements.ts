import { Router, Request, Response } from 'express';

export const achievementRoutes = Router();

achievementRoutes.get('/', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Get achievements' });
});

achievementRoutes.post('/:achievementId/unlock', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Achievement unlocked' });
});
