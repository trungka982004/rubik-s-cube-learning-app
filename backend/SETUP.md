# Rubik's Learn Backend Setup Guide

## Overview

The backend is a Node.js/Express server with SQLite database for the Rubik's Learn app. It handles user authentication, lesson management, progress tracking, achievements, and leaderboards.

## Prerequisites

- Node.js 18+
- npm or yarn
- SQLite3 (included via better-sqlite3)

## Installation

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
NODE_ENV=development
PORT=3000
DATABASE_PATH=./data/rubiks.db
JWT_SECRET=your-super-secret-key-change-this-in-production
API_URL=http://localhost:3000
CLIENT_URL=http://localhost:8081
```

## Project Structure

```
src/
├── index.ts           # Express app setup and server start
├── database.ts        # SQLite database initialization and schema
├── routes/
│   ├── auth.ts       # Authentication endpoints
│   ├── users.ts      # User profile endpoints
│   ├── lessons.ts    # Lesson data endpoints
│   ├── progress.ts   # User progress endpoints
│   ├── achievements.ts # Achievement endpoints
│   ├── practice.ts   # Practice session endpoints
│   └── leaderboard.ts # Leaderboard endpoints
└── middleware/       # Express middleware (optional)
```

## Running the Backend

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT)

## Database Schema

The database includes tables for:
- **users** - User accounts and authentication
- **user_stats** - User statistics and XP tracking
- **lessons** - Lesson content and metadata
- **lesson_progress** - User progress per lesson
- **achievements** - Achievement definitions
- **user_achievements** - User's unlocked achievements
- **practice_sessions** - Practice session records
- **daily_challenges** - Daily challenge data

All tables are created automatically on first run via `database.ts`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update profile
- `GET /api/users/:id/stats` - Get user stats

### Lessons
- `GET /api/lessons` - Get all lessons
- `GET /api/lessons/:id` - Get lesson details

### Progress
- `POST /api/progress/lesson/:id/complete` - Complete lesson
- `GET /api/progress/user/:id` - Get user progress

### Achievements
- `GET /api/achievements` - Get all achievements
- `GET /api/achievements/user/:id` - Get user's achievements

### Practice
- `POST /api/practice/session` - Start practice
- `POST /api/practice/session/:id/complete` - Complete practice

### Leaderboard
- `GET /api/leaderboard` - Get top 50 players
- `GET /api/leaderboard/user/:id/rank` - Get player rank

## Development

### Adding New Routes

1. Create a new file in `src/routes/newfeature.ts`
2. Import and mount in `src/index.ts`:
```typescript
import newfeatureRoutes from './routes/newfeature';
app.use('/api/newfeature', newfeatureRoutes);
```

### Database Queries

Use better-sqlite3 for synchronous queries:
```typescript
import db from './database';

const users = db.prepare('SELECT * FROM users').all();
```

### Testing

Run tests with:
```bash
npm test
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 3000 |
| `DATABASE_PATH` | SQLite database path | ./data/rubiks.db |
| `JWT_SECRET` | Secret for JWT tokens | change-me |
| `API_URL` | Backend API URL | http://localhost:3000 |
| `CLIENT_URL` | Frontend client URL | http://localhost:8081 |

## Common Issues

### Database Locked
If you get "database is locked" errors:
1. Ensure only one instance of the server is running
2. Check for hanging processes: `lsof -i :3000`
3. Delete `.db-journal` file if it exists

### Port Already in Use
Change the PORT in `.env` or kill the process using port 3000:
```bash
lsof -i :3000  # Find process
kill -9 <PID>  # Kill it
```

### JWT Errors
Make sure `JWT_SECRET` is set in `.env` and consistent across sessions.

## Deployment

### To Vercel

1. Create `vercel.json`:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "JWT_SECRET": "@jwt_secret",
    "DATABASE_PATH": "/tmp/rubiks.db"
  }
}
```

2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### To Heroku

1. Add Procfile:
```
web: npm start
```

2. Deploy:
```bash
heroku create your-app-name
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

## Support

For issues:
1. Check that Node.js version is 18+
2. Verify all dependencies are installed: `npm install`
3. Check `.env` file has all required variables
4. Review server logs for errors
5. Ensure database file has write permissions

---

For frontend setup, see main `README.md`
