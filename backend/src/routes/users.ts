import { Router, Request, Response } from 'express';
import { db } from '../database';

export const userRoutes = Router();

// Get user by ID
userRoutes.get('/:userId', (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const user: any = db.prepare(`
      SELECT id, username, email, level, total_xp as totalXP, streak, created_at as createdAt
      FROM users WHERE id = ?
    `).get(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Get user stats
userRoutes.get('/:userId/stats', (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const completedLessons = db.prepare(`
      SELECT COUNT(*) as count FROM lesson_progress
      WHERE user_id = ? AND completed = 1
    `).get(userId) as any;

    const achievements = db.prepare(`
      SELECT COUNT(*) as count FROM user_achievements WHERE user_id = ?
    `).get(userId) as any;

    res.json({
      userId,
      lessonsCompleted: completedLessons.count || 0,
      totalPracticeTime: 0, // Would calculate from practice sessions
      bestTime: 0,
      currentStreak: 0,
      longestStreak: 0,
      achievements: achievements.count || 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Update user
userRoutes.put('/:userId', (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { level, totalXP, streak } = req.body;

    const stmt = db.prepare(`
      UPDATE users
      SET level = ?, total_xp = ?, streak = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(level, totalXP, streak, userId);

    res.json({ success: true, message: 'User updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});
