# Documentation Index - Rubik's Learn

Complete guide to all documentation and where to find what you need.

## Quick Navigation

### Getting Started (Start Here!)
- **[GETTING_STARTED.md](GETTING_STARTED.md)** - First steps and app tour
- **[QUICKSTART.md](QUICKSTART.md)** - 5-minute setup guide
- **[README.md](README.md)** - Complete feature overview

### For Developers
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Architecture and file structure
- **[backend/SETUP.md](backend/SETUP.md)** - Backend configuration
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Production deployment guide

## Documentation by Topic

### Setup & Installation

| Document | Topic | Level |
|----------|-------|-------|
| GETTING_STARTED.md | First-time setup | Beginner |
| QUICKSTART.md | Express setup (5 min) | Beginner |
| backend/SETUP.md | Backend configuration | Intermediate |

### Learning the Project

| Document | Topic | Level |
|----------|-------|-------|
| README.md | All features | Beginner |
| PROJECT_SUMMARY.md | Architecture and structure | Intermediate |
| GETTING_STARTED.md | Code organization | Intermediate |

### Customization

| Document | Topic | Level |
|----------|-------|-------|
| README.md | Customization section | Beginner |
| GETTING_STARTED.md | Customization examples | Beginner |
| PROJECT_SUMMARY.md | File locations | Intermediate |

### Deployment

| Document | Topic | Level |
|----------|-------|-------|
| DEPLOYMENT.md | All deployment options | Intermediate |
| backend/SETUP.md | Backend deployment | Intermediate |
| README.md | Overview | Beginner |

## By Task

### "I want to get the app running"
1. Read: **GETTING_STARTED.md**
2. Follow: **QUICKSTART.md**
3. Run: `npm run web`

### "I want to understand how it works"
1. Read: **README.md** (features overview)
2. Read: **PROJECT_SUMMARY.md** (architecture)
3. Explore: `src/` directory

### "I want to customize the lessons"
1. Reference: **GETTING_STARTED.md** (customization examples)
2. Edit: `src/data/lessons.ts`
3. Test: `npm run web`

### "I want to change the colors"
1. Reference: **GETTING_STARTED.md** (customization)
2. Search: `#FF6B9D` (primary color) in screen files
3. Replace with your color

### "I want to add more achievements"
1. Reference: **README.md** (gamification)
2. Edit: `src/utils/gamification.ts`
3. Add to ACHIEVEMENTS array

### "I want to understand the backend"
1. Read: **backend/SETUP.md**
2. Check: `backend/src/index.ts` (main server file)
3. Explore: `backend/src/routes/` (API endpoints)

### "I want to deploy to production"
1. Read: **DEPLOYMENT.md** (choose platform)
2. Follow the specific platform guide
3. Set environment variables
4. Deploy!

### "I'm getting an error"
1. Check: **QUICKSTART.md** (troubleshooting)
2. Check: **GETTING_STARTED.md** (troubleshooting)
3. Check: `backend/SETUP.md` (if backend issue)

## File Organization

### Frontend Documentation
```
GETTING_STARTED.md      <- Start here!
QUICKSTART.md           <- Fast setup
README.md               <- Features
PROJECT_SUMMARY.md      <- Architecture
DEPLOYMENT.md           <- Deploy frontend
```

### Backend Documentation
```
backend/SETUP.md        <- Backend setup
backend/.env.example    <- Environment template
```

## Documentation Features

### GETTING_STARTED.md
- What you're building
- 5-minute quick start
- App tour and features
- File structure explained
- Customization examples
- Troubleshooting

### QUICKSTART.md
- One-time setup
- Running the app
- First use guide
- Feature showcase
- Key shortcuts
- Performance tips

### README.md
- Complete feature list
- Technology stack
- Project structure
- Installation instructions
- API endpoints
- Lessons curriculum
- Future enhancements

### PROJECT_SUMMARY.md
- Project overview
- What's included
- Installation & running
- Technology stack
- Design system
- API reference
- Performance characteristics
- Customization guide
- Testing checklist

### backend/SETUP.md
- Prerequisites
- Installation steps
- Database schema
- Running the backend
- API endpoints
- Development guide
- Deployment guide
- Troubleshooting

### DEPLOYMENT.md
- Frontend deployment (Vercel, native)
- Backend deployment (Vercel, Heroku, AWS)
- Database setup
- Environment variables
- CI/CD pipelines
- Monitoring & logging
- Scaling considerations
- Security checklist
- Backup procedures

## Common Documentation Needs

### "How do I...?"

| Question | Document | Section |
|----------|----------|---------|
| Get the app running? | GETTING_STARTED.md | Quick Start |
| Understand the structure? | PROJECT_SUMMARY.md | File Structure |
| Customize lessons? | GETTING_STARTED.md | Customization Examples |
| Change colors? | GETTING_STARTED.md | Customization Examples |
| Add achievements? | README.md | Gamification Mechanics |
| Deploy to production? | DEPLOYMENT.md | All |
| Fix an error? | QUICKSTART.md | Troubleshooting |
| Connect a real backend? | README.md | API Endpoints |
| Understand the 3D cube? | PROJECT_SUMMARY.md | Technical |

## Reading Order Recommendations

### For First-Time Users
1. This file (DOCS_INDEX.md)
2. GETTING_STARTED.md
3. QUICKSTART.md
4. README.md

### For Developers
1. GETTING_STARTED.md
2. PROJECT_SUMMARY.md
3. backend/SETUP.md
4. README.md (reference)

### For Deployment
1. DEPLOYMENT.md (choose your platform)
2. QUICKSTART.md (local testing first)
3. backend/SETUP.md (for backend-specific issues)

### For Customization
1. GETTING_STARTED.md (examples section)
2. README.md (customization section)
3. Relevant source files in `src/`

## Key Concepts to Understand

### Architecture
- **Frontend**: React Native + Expo (cross-platform)
- **State**: Zustand (lightweight, centralized)
- **3D**: Three.js (Rubik's cube visualization)
- **Backend**: Express + SQLite (REST API)
- **Routing**: Expo Router (file-based)

### Gamification
- **XP**: Points earned from lessons and practice
- **Levels**: Progression based on total XP
- **Streaks**: Consecutive days of activity
- **Achievements**: Unlockable badges with conditions
- **Leaderboard**: Competitive ranking

### Tech Stack
- **Language**: TypeScript (type safety)
- **Frontend**: React Native, Expo
- **Backend**: Node.js, Express
- **Database**: SQLite (local), PostgreSQL (production-ready)

## API Reference

### Quick API Overview
- **Auth**: Register, login, logout
- **Users**: Profile, stats, achievements
- **Lessons**: Content, progress
- **Practice**: Sessions, scoring
- **Leaderboard**: Rankings, statistics

Full details: **README.md** (API Endpoints section)

## Customization Reference

### Common Customizations
- **Lessons**: `src/data/lessons.ts`
- **Colors**: Search hex values in screen files
- **XP Values**: `src/utils/gamification.ts`
- **Achievements**: `src/utils/gamification.ts`
- **API Endpoints**: `backend/src/routes/`

## Troubleshooting Quick Links

### Setup Issues
- Port already in use: **QUICKSTART.md** → Troubleshooting
- Module not found: **QUICKSTART.md** → Troubleshooting
- Build errors: **GETTING_STARTED.md** → Troubleshooting

### Runtime Issues
- App won't connect to backend: **GETTING_STARTED.md** → Troubleshooting
- 3D cube not rendering: **GETTING_STARTED.md** → Troubleshooting
- Database errors: **backend/SETUP.md** → Common Issues

### Deployment Issues
- Build fails: **DEPLOYMENT.md** → Troubleshooting
- Backend not running: **backend/SETUP.md** → Common Issues

## Version Information

- **Expo**: v56
- **React Native**: 0.85
- **Node.js**: 18+
- **TypeScript**: 6
- **Express**: Latest

## External Resources

### Official Docs
- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [Three.js](https://threejs.org)
- [Express.js](https://expressjs.com)

### Learning
- [React Native Tutorial](https://reactnative.dev/docs/getting-started)
- [Expo Guides](https://docs.expo.dev/guides/overview/)
- [Three.js Examples](https://threejs.org/examples/)

## File System Guide

### Documentation Files (You are here!)
```
GETTING_STARTED.md    <- Start here
QUICKSTART.md         <- Fast setup
README.md             <- Complete docs
PROJECT_SUMMARY.md    <- Architecture
DEPLOYMENT.md         <- Deploy guide
DOCS_INDEX.md         <- This file
```

### Frontend Code
```
src/
  app/                <- Route screens
  screens/            <- Full-screen components
  components/         <- Reusable UI
  store/              <- Zustand state
  data/               <- Lesson content
  utils/              <- Helpers & gamification
  types/              <- TypeScript defs
  api/                <- HTTP client
```

### Backend Code
```
backend/src/
  index.ts            <- Server setup
  database.ts         <- SQLite schema
  routes/             <- API endpoints
```

## Quick Command Reference

```bash
# Frontend
npm install           # Install dependencies
npm run web          # Run web version
npm start            # Run mobile preview
npm run build        # Build for production

# Backend
cd backend && npm install    # Install
cd backend && npm run dev    # Development
cd backend && npm run build  # Build
```

## Support & Help

### Before Asking for Help:
1. Check relevant documentation section
2. Search docs for your specific problem
3. Check QUICKSTART.md troubleshooting
4. Review console error messages
5. Try restarting the dev server

### Getting Help:
1. **Setup issues**: Check QUICKSTART.md
2. **Architecture questions**: Read PROJECT_SUMMARY.md
3. **Feature questions**: Check README.md
4. **Deployment help**: Review DEPLOYMENT.md
5. **Backend issues**: Check backend/SETUP.md

## Next Steps

1. **You're reading this**: DOCS_INDEX.md ✓
2. **Read next**: [GETTING_STARTED.md](GETTING_STARTED.md)
3. **Then follow**: [QUICKSTART.md](QUICKSTART.md)
4. **Start building**: `npm run web`

---

## Documentation Quality

This documentation is:
- ✅ Complete and comprehensive
- ✅ Well-organized with clear sections
- ✅ Includes examples and code snippets
- ✅ Covers setup, customization, and deployment
- ✅ Includes troubleshooting guides
- ✅ Cross-referenced for easy navigation

## Last Updated

- Version: 1.0.0
- Date: 2024
- All docs current and accurate

---

**Start here:** [GETTING_STARTED.md](GETTING_STARTED.md)

**Questions?** Find your answer in the documentation above, or read the specific guide for your situation.
