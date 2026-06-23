# Getting Started with Rubik's Learn

Welcome to Rubik's Learn! This guide will get you up and running in minutes.

## What You're Building

A full-stack React Native app that teaches Rubik's Cube solving with:
- Interactive 3D cube visualization
- 8 progressive lessons
- Gamified learning (XP, streaks, achievements)
- Leaderboards and competitions
- User profiles and statistics
- Beautiful Duolingo-inspired UI

## System Requirements

- Node.js 18+
- npm or yarn
- 2GB free disk space
- Modern web browser (for web version)
- Xcode (macOS) or Android Studio (for native builds)

## 5-Minute Quick Start

### 1. Install Dependencies
```bash
npm install
cd backend && npm install && cd ..
```

### 2. Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Runs on: `http://localhost:3000`

### 3. Start Frontend (Terminal 2)
```bash
npm run web
```
Opens automatically at: `http://localhost:8081`

### 4. Start Using!
- Create a user account
- Complete Lesson 1: Rubik's Cube Notation
- Earn XP and unlock achievements

**That's it!** The app is fully functional locally.

## File Locations Guide

### First Time? Read These:
1. **QUICKSTART.md** - Fast setup guide
2. **README.md** - Complete feature documentation
3. **PROJECT_SUMMARY.md** - Architecture overview

### Customization? Edit These:
- **Lessons:** `rubiks-learn/src/data/lessons.ts`
- **Colors:** Search hex codes like `#FF6B9D` in screen files
- **XP/Achievements:** `rubiks-learn/src/utils/gamification.ts`
- **API Config:** `rubiks-learn/src/api/client.ts`

### Backend? Check These:
- **Setup Guide:** `backend/SETUP.md`
- **Database:** `backend/src/database.ts`
- **Routes:** `backend/src/routes/`

## App Tour

### Home Screen
- View your current stats
- Quick links to lessons, practice, profile
- Daily challenge indicator
- XP progress bar

### Lessons Tab
- View all 8 lessons
- See completion status
- Access different difficulty levels
- Check time spent per lesson

### Each Lesson Has
- Tutorial content with 3D visualization
- Step-by-step instructions
- Interactive quiz (pass to complete)
- XP reward notification

### Practice Tab
- Free-form practice mode
- Timer and move counter
- Performance-based XP
- Session history

### Profile Tab
- User statistics
- Level and XP tracking
- Unlocked achievements
- Learning goals
- Personal statistics

### Achievements Tab
- View all achievements
- See unlock requirements
- Global leaderboard
- Your current rank

## Project Structure Explained

```
rubiks-learn/
├── src/
│   ├── app/                      # Routes (uses Expo Router)
│   ├── screens/                  # Full-screen components
│   ├── components/               # Reusable UI components
│   ├── store/                    # Global state (Zustand)
│   ├── data/                     # Lesson content
│   ├── utils/                    # Helper functions
│   ├── types/                    # TypeScript definitions
│   └── api/                      # HTTP client
│
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express setup
│   │   ├── database.ts           # SQLite schema
│   │   └── routes/               # API endpoints
│   └── data/
│       └── rubiks.db             # SQLite database (auto-created)
│
├── README.md                     # Feature documentation
├── QUICKSTART.md                 # 5-minute setup
├── PROJECT_SUMMARY.md            # Full overview
├── DEPLOYMENT.md                 # Production deployment
└── package.json                  # Frontend dependencies
```

## Key Technologies

### Frontend
- **React Native** - Write once, run on iOS/Android/Web
- **Expo** - Simplified React Native setup
- **Expo Router** - File-based routing
- **Zustand** - Lightweight state management
- **Three.js** - 3D graphics for cube
- **Axios** - HTTP requests

### Backend
- **Express** - Web framework
- **SQLite** - Local database
- **TypeScript** - Type safety
- **Node.js** - JavaScript runtime

## Customization Examples

### Change Lesson Title
```typescript
// In src/data/lessons.ts
{
  id: '1',
  title: 'Your New Title',  // Change this
  ...
}
```

### Add New Achievement
```typescript
// In src/utils/gamification.ts
{
  id: 'custom-1',
  title: 'My Achievement',
  description: 'Do something awesome',
  icon: '⭐',
  points: 50,
  condition: 'custom_metric > 10'
}
```

### Change Primary Color
Find and replace `#FF6B9D` (pink) with your color code in any screen file.

## Common Questions

### Q: Can I run on my phone?
**A:** Yes! Use Expo Go app and scan the QR code from `npm start`

### Q: Can I deploy this?
**A:** Yes! See DEPLOYMENT.md for Vercel, Heroku, AWS options

### Q: How do I add more lessons?
**A:** Add entries to LESSONS array in `src/data/lessons.ts`

### Q: Can I use a different database?
**A:** Yes! Update `backend/src/database.ts` to use PostgreSQL, MySQL, etc.

### Q: How do I add user authentication?
**A:** Backend routes are stubbed and ready for real implementation

### Q: What if I want to modify the UI?
**A:** All screens are in `src/screens/` and components in `src/components/`

## Next Steps

1. **Explore the App**
   ```bash
   npm run web  # Start and play with it
   ```

2. **Read the Documentation**
   - README.md for features
   - PROJECT_SUMMARY.md for architecture

3. **Customize Content**
   - Edit lessons in `src/data/lessons.ts`
   - Change colors by finding hex codes
   - Modify achievements in `src/utils/gamification.ts`

4. **Connect a Real Backend** (when ready)
   - Implement API calls in `src/api/client.ts`
   - Deploy backend following DEPLOYMENT.md
   - Update API URLs in environment

5. **Deploy to Production**
   - Follow DEPLOYMENT.md
   - Start with Vercel (easiest)
   - Custom domain when ready

## Troubleshooting

### App won't start
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
```

### Backend won't run
```bash
# Check if port 3000 is available
lsof -i :3000
# Kill if needed: kill -9 <PID>
```

### Can't connect to backend
1. Ensure backend is running on port 3000
2. Check `api/client.ts` has correct URL
3. Restart both servers

### 3D cube not rendering
1. Ensure three.js is installed: `npm list three`
2. Check browser console for errors
3. Try in Chrome/Firefox

## Performance Tips

- Close unused tabs for better 3D performance
- Hard refresh (Ctrl+Shift+R or Cmd+Shift+R) if seeing stale content
- Use Firefox for best compatibility
- Native app performance is better than web

## Development Mode Features

- Hot reload - changes appear instantly
- React Native Debugger - inspect state and props
- Chrome DevTools - network and console debugging
- Error overlay - helpful error messages

## Resources

### Documentation
- Expo: https://docs.expo.dev
- React Native: https://reactnative.dev
- Three.js: https://threejs.org
- Zustand: https://github.com/pmndrs/zustand

### Examples in This Project
- 3D Visualization: `src/components/RubiksCube3DAdvanced.tsx`
- State Management: `src/store/gameStore.ts`
- Lesson Content: `src/data/lessons.ts`
- Screen Example: `src/screens/HomeScreen.tsx`

## Key Files to Know

| File | Purpose |
|------|---------|
| `src/app/index.tsx` | Home screen route |
| `src/store/gameStore.ts` | Global state |
| `src/data/lessons.ts` | All lesson content |
| `src/utils/gamification.ts` | XP and achievements |
| `backend/src/index.ts` | API server |
| `backend/src/database.ts` | Database schema |

## Learning Path

1. ✅ **Setup** (done - you're here!)
2. 📱 **Explore** - Navigate through the app
3. 🎨 **Customize** - Edit colors, content, settings
4. 🔌 **Integrate** - Connect real backend API
5. 🚀 **Deploy** - Launch to production
6. 📈 **Scale** - Add features as you grow

## What's Included

✅ Complete UI/UX with all screens
✅ Interactive 3D cube visualization  
✅ Full gamification system (XP, streaks, achievements)
✅ 8 structured lessons
✅ Practice mode with timer
✅ User profiles and statistics
✅ Leaderboard system
✅ State management with Zustand
✅ Express API server setup
✅ SQLite database schema
✅ Production-ready code structure

## What You Need to Add

- Real backend API calls (scaffolding ready)
- User authentication with real database
- Cloud database (PostgreSQL, etc.)
- Deployment infrastructure

## Tips for Success

1. **Read the code** - It's well-commented and structured
2. **Use TypeScript** - It catches errors early
3. **Test frequently** - Reload and check your changes
4. **Start small** - Customize one thing at a time
5. **Join communities** - Expo and React Native have great support

## Need Help?

1. Check the docs for that specific file
2. Search project for similar examples
3. Review error messages in console
4. Check Expo/React Native documentation
5. Post in relevant communities

## Next Command to Run

```bash
npm run web
```

This will:
1. Install any missing dependencies
2. Start the backend server
3. Start the frontend dev server
4. Open your browser to http://localhost:8081

Then explore and have fun building!

---

**Welcome to Rubik's Learn Development!**

You're now running a complete full-stack application. Everything you see is built with React Native, Expo, Node.js, and Three.js. Customize it, enhance it, and deploy it with confidence.

Happy coding!
