import { Router, Request, Response } from 'express';

export const lessonRoutes = Router();

lessonRoutes.get('/', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Get all lessons' });
});

lessonRoutes.get('/:lessonId', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Get lesson', lessonId: req.params.lessonId });
});

lessonRoutes.post('/:lessonId/complete', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Lesson completed' });
});
