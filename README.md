# Rubik's Learn - Duolingo-Style Rubik's Cube Learning App

A comprehensive React Native Expo application for learning how to solve Rubik's Cubes with gamification features inspired by Duolingo.

## Features

### Core Learning System
- 8 structured lessons covering the Layer-by-Layer solving method
- Interactive 3D Rubik's Cube visualization with touch controls
- Step-by-step tutorials with detailed explanations
- Quiz validation system ensuring learning retention
- Interactive practice mode with timer and move counter

### Gamification System
- XP (Experience Points) system with level progression (1-50+)
- Daily streaks tracker to encourage consistent practice
- 20+ achievements with unlocking conditions
- Leaderboard showing top performers
- Daily challenges with bonus XP rewards
- Achievement showcase on user profile

### User Features
- User authentication and profile management
- Personal dashboard showing learning statistics
- Progress tracking across all lessons
- Goal setting system (Level targets, lesson completion, streaks)
- Learning time statistics
- Account creation with email and password

### 3D Visualization
- Real-time 3D Rubik's Cube rendering
- Touch gesture controls (drag to rotate)
- Multiple visualization states for different learning contexts
- Performance-optimized rendering using expo-three

## Project Structure

```
rubiks-learn/
├── src/
│   ├── app/                    # Expo Router screens
│   │   ├── index.tsx          # Home screen
│   │   ├── lessons.tsx        # Lessons list
│   │   ├── lesson/[id].tsx    # Lesson detail
│   │   ├── practice.tsx       # Practice mode
│   │   ├── profile.tsx        # User profile
│   │   └── achievements.tsx   # Achievements
│   ├── screens/               # Screen components
│   │   ├── HomeScreen.tsx
│   │   ├── LessonsScreen.tsx
│   │   ├── LessonDetailScreen.tsx
│   │   ├── PracticeScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   └── AchievementsScreen.tsx
│   ├── components/            # Reusable components
│   │   ├── RubiksCube3D.tsx
│   │   ├── RubiksCube3DAdvanced.tsx
│   │   └── BottomNavigation.tsx
│   ├── store/                 # Zustand state management
│   │   └── gameStore.ts
│   ├── data/                  # Static data
│   │   └── lessons.ts
│   ├── utils/                 # Utility functions
│   │   └── gamification.ts
│   ├── types/                 # TypeScript types
│   │   └── index.ts
│   └── api/                   # API client
│       └── client.ts
└── backend/                   # Node/Express backend
    ├── src/
    │   ├── index.ts          # Server entry point
    │   ├── database.ts       # SQLite setup
    │   └── routes/
    │       ├── auth.ts
    │       ├── users.ts
    │       ├── lessons.ts
    │       ├── progress.ts
    │       ├── achievements.ts
    │       ├── practice.ts
    │       └── leaderboard.ts
    └── package.json

```

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Expo CLI: `npm install -g expo-cli`
- SQLite3

### Installation

Cài đặt tất cả dependencies (cả root, frontend và backend) bằng 1 lệnh duy nhất tại thư mục gốc:
```bash
npm run install:all
```

*(Hoặc cài riêng từng phần: `npm install`, `cd rubiks-learn && npm install`, `cd backend && npm install`)*

---

### Chạy Dự Án (All-in-One & Tối Ưu Nhất)

Chạy **cả Backend và Frontend cùng lúc** với 1 lệnh duy nhất tại thư mục gốc:
```bash
npm start
# hoặc: npm run dev
```
> Terminal sẽ tự động chạy song song:
> - **Backend API**: `http://localhost:3001` (nhãn màu tím `[BACKEND]`)
> - **Frontend Expo Web**: `http://localhost:8081` (nhãn màu xanh `[FRONTEND]`)

---

### Chạy Riêng Lẻ (Nếu Cần)

Nếu chỉ muốn chạy riêng một phần từ thư mục gốc:
- **Chỉ Frontend Web**:
  ```bash
  npm run web
  ```
- **Chỉ Backend Server**:
  ```bash
  npm run backend
  ```
- **Chỉ Mobile (Android / iOS)**:
  ```bash
  npm run android
  # hoặc
  npm run ios
  ```

## Technology Stack

### Frontend
- **Framework**: React Native with Expo
- **Navigation**: Expo Router
- **State Management**: Zustand
- **3D Graphics**: three.js with expo-three
- **Styling**: React Native StyleSheet with custom design system
- **HTTP Client**: axios

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite with better-sqlite3
- **Language**: TypeScript

## Lessons Curriculum

1. **Rubik's Cube Notation** - Learn the standard notation for cube moves
2. **White Cross** - Build the white cross on the bottom layer
3. **White Corners** - Complete the first layer corners
4. **Middle Layer** - Solve the middle layer of the cube
5. **Top Cross** - Form a cross on the top face
6. **Top Corners** - Position and orient corners on the top
7. **Edge Permutation** - Solve the final edge pieces
8. **Speedcubing Tips** - Learn optimization techniques for faster solving

## Gamification Mechanics

### XP System
- Each lesson completion: 100 XP
- Each practice session: 50-200 XP (based on performance)
- Daily challenge completion: 50 bonus XP
- Level progression: 500 XP per level

### Streaks
- Maintained by completing at least one lesson or practice per day
- Special bonus rewards at 7-day, 14-day, and 30-day milestones
- Streak display on home screen and profile

### Achievements
- First Lesson Completed
- Speed Solver (complete practice under 30 seconds)
- Perfect Quiz (score 100% on lesson quiz)
- Consistency Seeker (7-day streak)
- Speedcubing Champion (10+ practice sessions)
- And 15+ more...

## API Endpoints (Backend)

> 🚀 **Swagger UI Trực Quan Hóa API**:
> Truy cập trực tiếp tại: **[http://localhost:3001/api-docs](http://localhost:3001/api-docs)**
> OpenAPI JSON Spec: `http://localhost:3001/api-docs.json`
> Hỗ trợ kiểm thử trực tiếp (Try it out), xem Request/Response schema, JWT Authentication.

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:id/stats` - Get user statistics

### Lessons
- `GET /api/lessons` - Get all lessons
- `GET /api/lessons/:id` - Get specific lesson

### Progress
- `POST /api/progress/lesson/:id/complete` - Mark lesson as complete
- `GET /api/progress/user/:id` - Get user progress

### Achievements
- `GET /api/achievements` - Get all achievements
- `GET /api/achievements/user/:id` - Get user achievements

### Practice
- `POST /api/practice/session` - Create practice session
- `POST /api/practice/session/:id/complete` - Complete practice

### Leaderboard
- `GET /api/leaderboard` - Get top 50 players
- `GET /api/leaderboard/user/:id/rank` - Get user rank

## State Management (Zustand)

### gameStore
- `user` - Current user object
- `userStats` - User statistics
- `lessonProgress` - Array of lesson progress
- `unlockedAchievements` - Array of unlocked achievements
- `currentLesson` - Currently viewed lesson
- `setCurrentLesson()` - Set active lesson
- `addXP()` - Add XP to user
- `completeLesson()` - Mark lesson complete
- `unlockAchievement()` - Unlock achievement

## Performance Optimizations

- Memoized components to prevent unnecessary re-renders
- Lazy loading of lesson content
- Optimized 3D cube rendering with expo-three
- Efficient state updates using Zustand
- Image and asset optimization

## Browser Support

- iOS 12+
- Android 5.0+
- Web (Chrome, Firefox, Safari, Edge)

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## Future Enhancements

- Advanced 3D visualization with AR support
- Community-generated content and tutorials
- Multiplayer speedcubing competitions
- Integration with YouTube tutorials
- Push notifications for daily reminders
- Social sharing of achievements
- Offline mode for lessons
- Dark mode support

## License

MIT License - See LICENSE file for details

## Support

For issues and feature requests, please open an issue on GitHub or contact support@rubikslearn.app

---

**Made with ❤️ for Rubik's Cube enthusiasts**
