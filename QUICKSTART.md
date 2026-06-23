# Quick Start Guide - Rubik's Learn

Get up and running with the Rubik's Learn app in 5 minutes!

## One-Time Setup

### Step 1: Clone and Install
```bash
# Frontend dependencies
npm install

# Backend dependencies
cd backend
npm install
cd ..
```

### Step 2: Configure Backend
```bash
# Copy environment template
cd backend
cp .env.example .env
cd ..
```

Edit `backend/.env` if needed (defaults work fine for local development).

## Running the App

### Option A: Web Preview (Recommended for Testing)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend runs on `http://localhost:3000`

**Terminal 2 - Frontend:**
```bash
npm run web
```
Frontend opens at `http://localhost:8081`

You can now interact with the app in your web browser!

### Option B: Mobile Preview

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm start
```

Then in the Expo CLI:
- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app (mobile)

## First Time Using the App

1. **Home Screen** - See your stats and quick links
2. **Lessons Tab** - Start with Lesson 1: Rubik's Cube Notation
3. **Complete Lesson** - Watch the tutorial and pass the quiz
4. **Get XP** - Earn points for completing lessons
5. **Practice** - Use Practice mode to improve your solving time
6. **Track Progress** - View your achievements and stats on the Profile tab

## Features to Try

✨ **Interactive 3D Cube** - Drag to rotate on lesson pages

🎮 **Practice Mode** - Compete against the timer

🏆 **Achievements** - Unlock badges by completing challenges

📊 **Leaderboard** - See how you rank against others

💾 **Progress Saving** - Your learning progress is automatically saved

## Project Structure at a Glance

```
rubiks-learn/              # Frontend (Expo React Native)
├── src/screens/           # App screens
├── src/components/        # Reusable components
├── src/store/             # State management (Zustand)
└── src/data/              # Lessons content

backend/                   # Backend (Node/Express)
├── src/routes/            # API endpoints
├── src/database.ts        # Database setup
└── .env                   # Environment config
```

## Customization

### Change Lessons Content
Edit `rubiks-learn/src/data/lessons.ts`

### Modify Colors/Theme
Update color hex values in any screen file (e.g., `#FF6B9D` for pink)

### Adjust Gamification
Edit `rubiks-learn/src/utils/gamification.ts` to change XP values, achievements, etc.

## Troubleshooting

### "Port 8081 already in use"
```bash
# Kill the process
lsof -i :8081
kill -9 <PID>
```

### "Cannot find module" error
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### Backend won't connect
1. Make sure backend is running on `http://localhost:3000`
2. Check `backend/.env` has `PORT=3000`
3. Restart both servers

### Database errors
```bash
# Reset database
rm backend/data/rubiks.db
npm run dev  # in backend folder
```

## Next Steps

- **Customize Lessons** - Add your own Rubik's cube solving techniques
- **Add More Achievements** - Create fun milestones to reach
- **Deploy** - Follow backend/SETUP.md for Vercel or Heroku deployment
- **Mobile Build** - Run `npm run build` for production iOS/Android

## Key Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `R` | Reload app (web) |
| `D` | Open developer menu |
| `I` | Open Inspector (web) |

## Need Help?

1. Check the main `README.md` for full documentation
2. See `backend/SETUP.md` for backend-specific issues
3. Review `src/types/index.ts` for data structures
4. Inspect `src/data/lessons.ts` to understand lesson format

## Performance Tips

- Clear browser cache if seeing old content: `Ctrl+Shift+R` or `Cmd+Shift+R`
- Close unused browser tabs to improve 3D rendering performance
- Use Firefox/Chrome for best compatibility

## Development Tips

- Use React Native Debugger for better console visibility
- Hot reload works automatically when you save files
- The 3D cube can be tested in any lesson without completing it
- Mock user data auto-populates on first load

---

**Happy Learning! 🎉**

For more details, check out the full README.md
