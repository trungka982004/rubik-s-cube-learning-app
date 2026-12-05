-- CreateEnum
CREATE TYPE "CfopPhase" AS ENUM ('CROSS', 'F2L', 'ADV_F2L', 'OLL', 'PLL');

-- CreateEnum
CREATE TYPE "LessonNodeType" AS ENUM ('STANDARD', 'BONUS', 'CHEST');

-- CreateEnum
CREATE TYPE "CubeType" AS ENUM ('CUBE_2X2', 'CUBE_3X3', 'CUBE_4X4', 'CUBE_5X5');

-- CreateEnum
CREATE TYPE "SolvePenalty" AS ENUM ('NONE', 'PLUS_2', 'DNF');

-- CreateEnum
CREATE TYPE "AlgoCategory" AS ENUM ('F2L', 'OLL', 'PLL');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateEnum
CREATE TYPE "ExperienceLevel" AS ENUM ('NEVER_SOLVED', 'BEGINNER', 'INTERMEDIATE', 'SPEEDCUBER');

-- CreateEnum
CREATE TYPE "CubeColorScheme" AS ENUM ('STANDARD', 'CYBERPUNK', 'PASTEL', 'CARBON');

-- CreateEnum
CREATE TYPE "LeagueTier" AS ENUM ('BRONZE', 'SILVER', 'GOLD', 'SAPPHIRE', 'DIAMOND');

-- CreateEnum
CREATE TYPE "ShopItemType" AS ENUM ('STREAK_FREEZE', 'DOUBLE_XP_BOOST', 'HEART_REFILL', 'CUBE_SKIN');

-- CreateEnum
CREATE TYPE "XpSource" AS ENUM ('LESSON', 'CHEST', 'TIMER_SOLVE', 'TIMER_PB', 'ALGO_MASTERY', 'ALGO_DRILL', 'ACHIEVEMENT', 'DAILY_QUEST');

-- CreateEnum
CREATE TYPE "FriendshipStatus" AS ENUM ('PENDING', 'ACCEPTED', 'BLOCKED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT,
    "bio" TEXT,
    "avatarUrl" TEXT,
    "wcaId" TEXT,
    "isPro" BOOLEAN NOT NULL DEFAULT false,
    "level" INTEGER NOT NULL DEFAULT 1,
    "totalXp" INTEGER NOT NULL DEFAULT 0,
    "gems" INTEGER NOT NULL DEFAULT 0,
    "hearts" INTEGER NOT NULL DEFAULT 5,
    "heartsUpdatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "currentStreak" INTEGER NOT NULL DEFAULT 0,
    "longestStreak" INTEGER NOT NULL DEFAULT 0,
    "lastActiveDate" TIMESTAMP(3),
    "streakFreezes" INTEGER NOT NULL DEFAULT 0,
    "doubleXpUntil" TIMESTAMP(3),
    "leagueTier" "LeagueTier" NOT NULL DEFAULT 'BRONZE',
    "activeCubeSkin" "CubeColorScheme" NOT NULL DEFAULT 'STANDARD',
    "experienceLevel" "ExperienceLevel",
    "dailyGoalMinutes" INTEGER NOT NULL DEFAULT 10,
    "useInspection" BOOLEAN NOT NULL DEFAULT true,
    "inspectionVoiceAlerts" BOOLEAN NOT NULL DEFAULT true,
    "notificationsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "soundEnabled" BOOLEAN NOT NULL DEFAULT true,
    "smartCubeEnabled" BOOLEAN NOT NULL DEFAULT false,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "familyId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumSection" (
    "id" TEXT NOT NULL,
    "sectionNum" INTEGER NOT NULL,
    "phaseCode" "CfopPhase" NOT NULL,
    "phaseName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "accentColor" TEXT NOT NULL,
    "bevelColor" TEXT NOT NULL,
    "bgColor" TEXT NOT NULL,

    CONSTRAINT "CurriculumSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumUnit" (
    "id" TEXT NOT NULL,
    "sectionId" TEXT NOT NULL,
    "sectionNum" INTEGER NOT NULL,
    "unitNum" INTEGER NOT NULL,
    "phaseCode" "CfopPhase" NOT NULL,
    "phaseName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "accentColor" TEXT NOT NULL,
    "bevelColor" TEXT NOT NULL,
    "bgColor" TEXT NOT NULL,
    "guideSummary" TEXT NOT NULL,
    "guideTips" JSONB NOT NULL,
    "coreFormulas" JSONB NOT NULL,

    CONSTRAINT "CurriculumUnit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurriculumLesson" (
    "id" TEXT NOT NULL,
    "unitId" TEXT NOT NULL,
    "sectionNum" INTEGER NOT NULL,
    "unitNum" INTEGER NOT NULL,
    "lessonNum" INTEGER NOT NULL,
    "globalOrder" INTEGER NOT NULL,
    "nodeType" "LessonNodeType" NOT NULL DEFAULT 'STANDARD',
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "notation" TEXT,
    "options" JSONB NOT NULL,
    "correctAnswer" INTEGER NOT NULL,
    "explanation" TEXT NOT NULL,
    "xpReward" INTEGER NOT NULL,
    "gemReward" INTEGER NOT NULL DEFAULT 0,
    "cubeSituationKey" TEXT,

    CONSTRAINT "CurriculumLesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserLessonProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "bestScore" INTEGER NOT NULL DEFAULT 0,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "timeSpentSec" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserLessonProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SolveSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cubeType" "CubeType" NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Default',
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SolveSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimerSolve" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "cubeType" "CubeType" NOT NULL,
    "scramble" TEXT NOT NULL,
    "rawTimeMs" INTEGER NOT NULL,
    "penalty" "SolvePenalty" NOT NULL DEFAULT 'NONE',
    "effectiveTimeMs" INTEGER,
    "inspectionUsed" BOOLEAN NOT NULL DEFAULT true,
    "inspectionMs" INTEGER,
    "movesCount" INTEGER,
    "isPb" BOOLEAN NOT NULL DEFAULT false,
    "crossMs" INTEGER,
    "f2lMs" INTEGER,
    "ollMs" INTEGER,
    "pllMs" INTEGER,
    "clientId" TEXT,
    "solvedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TimerSolve_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Algorithm" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "AlgoCategory" NOT NULL,
    "subcategory" TEXT,
    "movesCount" INTEGER NOT NULL,
    "notation" TEXT NOT NULL,
    "triggers" TEXT NOT NULL,
    "recognition" TEXT NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "cubeSituationKey" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Algorithm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserAlgorithmProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "algorithmId" TEXT NOT NULL,
    "isMastered" BOOLEAN NOT NULL DEFAULT false,
    "masteredAt" TIMESTAMP(3),
    "bestTimeMs" INTEGER,
    "drillCount" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserAlgorithmProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AlgorithmDrill" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "algorithmId" TEXT NOT NULL,
    "timeMs" INTEGER NOT NULL,
    "accurate" BOOLEAN NOT NULL DEFAULT true,
    "isPb" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AlgorithmDrill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Achievement" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#58CC02',
    "conditionKey" TEXT NOT NULL,
    "targetValue" INTEGER NOT NULL DEFAULT 1,
    "xpReward" INTEGER NOT NULL DEFAULT 50,
    "gemReward" INTEGER NOT NULL DEFAULT 10,

    CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserAchievement" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "achievementId" TEXT NOT NULL,
    "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserAchievement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyQuest" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "targetValue" INTEGER NOT NULL,
    "xpReward" INTEGER NOT NULL,
    "gemReward" INTEGER NOT NULL,

    CONSTRAINT "DailyQuest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserDailyQuest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questId" TEXT NOT NULL,
    "progress" INTEGER NOT NULL DEFAULT 0,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "claimedAt" TIMESTAMP(3),

    CONSTRAINT "UserDailyQuest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShopItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "priceGems" INTEGER NOT NULL,
    "itemType" "ShopItemType" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "ShopItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserInventory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "shopItemId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "equipped" BOOLEAN NOT NULL DEFAULT false,
    "acquiredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserInventory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "XpTransaction" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "source" "XpSource" NOT NULL,
    "referenceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "XpTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeagueWeekEntry" (
    "id" TEXT NOT NULL,
    "weekStart" DATE NOT NULL,
    "leagueTier" "LeagueTier" NOT NULL,
    "cohortId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "weeklyXp" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "LeagueWeekEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Friendship" (
    "id" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "addresseeId" TEXT NOT NULL,
    "status" "FriendshipStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Friendship_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "User_wcaId_key" ON "User"("wcaId");

-- CreateIndex
CREATE INDEX "User_totalXp_idx" ON "User"("totalXp" DESC);

-- CreateIndex
CREATE INDEX "User_leagueTier_idx" ON "User"("leagueTier");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

-- CreateIndex
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");

-- CreateIndex
CREATE INDEX "RefreshToken_familyId_idx" ON "RefreshToken"("familyId");

-- CreateIndex
CREATE UNIQUE INDEX "CurriculumSection_sectionNum_key" ON "CurriculumSection"("sectionNum");

-- CreateIndex
CREATE INDEX "CurriculumUnit_sectionId_unitNum_idx" ON "CurriculumUnit"("sectionId", "unitNum");

-- CreateIndex
CREATE UNIQUE INDEX "CurriculumUnit_sectionNum_unitNum_key" ON "CurriculumUnit"("sectionNum", "unitNum");

-- CreateIndex
CREATE UNIQUE INDEX "CurriculumLesson_globalOrder_key" ON "CurriculumLesson"("globalOrder");

-- CreateIndex
CREATE INDEX "CurriculumLesson_unitId_lessonNum_idx" ON "CurriculumLesson"("unitId", "lessonNum");

-- CreateIndex
CREATE UNIQUE INDEX "CurriculumLesson_sectionNum_unitNum_lessonNum_key" ON "CurriculumLesson"("sectionNum", "unitNum", "lessonNum");

-- CreateIndex
CREATE INDEX "UserLessonProgress_userId_completed_idx" ON "UserLessonProgress"("userId", "completed");

-- CreateIndex
CREATE UNIQUE INDEX "UserLessonProgress_userId_lessonId_key" ON "UserLessonProgress"("userId", "lessonId");

-- CreateIndex
CREATE INDEX "SolveSession_userId_cubeType_idx" ON "SolveSession"("userId", "cubeType");

-- CreateIndex
CREATE INDEX "TimerSolve_userId_cubeType_solvedAt_idx" ON "TimerSolve"("userId", "cubeType", "solvedAt" DESC);

-- CreateIndex
CREATE INDEX "TimerSolve_userId_cubeType_effectiveTimeMs_idx" ON "TimerSolve"("userId", "cubeType", "effectiveTimeMs");

-- CreateIndex
CREATE INDEX "TimerSolve_sessionId_solvedAt_idx" ON "TimerSolve"("sessionId", "solvedAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "TimerSolve_userId_clientId_key" ON "TimerSolve"("userId", "clientId");

-- CreateIndex
CREATE INDEX "Algorithm_category_sortOrder_idx" ON "Algorithm"("category", "sortOrder");

-- CreateIndex
CREATE INDEX "UserAlgorithmProgress_userId_isMastered_idx" ON "UserAlgorithmProgress"("userId", "isMastered");

-- CreateIndex
CREATE UNIQUE INDEX "UserAlgorithmProgress_userId_algorithmId_key" ON "UserAlgorithmProgress"("userId", "algorithmId");

-- CreateIndex
CREATE INDEX "AlgorithmDrill_userId_algorithmId_createdAt_idx" ON "AlgorithmDrill"("userId", "algorithmId", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "Achievement_conditionKey_key" ON "Achievement"("conditionKey");

-- CreateIndex
CREATE INDEX "UserAchievement_userId_idx" ON "UserAchievement"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserAchievement_userId_achievementId_key" ON "UserAchievement"("userId", "achievementId");

-- CreateIndex
CREATE INDEX "DailyQuest_date_idx" ON "DailyQuest"("date");

-- CreateIndex
CREATE UNIQUE INDEX "DailyQuest_date_code_key" ON "DailyQuest"("date", "code");

-- CreateIndex
CREATE INDEX "UserDailyQuest_userId_idx" ON "UserDailyQuest"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserDailyQuest_userId_questId_key" ON "UserDailyQuest"("userId", "questId");

-- CreateIndex
CREATE INDEX "UserInventory_userId_idx" ON "UserInventory"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserInventory_userId_shopItemId_key" ON "UserInventory"("userId", "shopItemId");

-- CreateIndex
CREATE INDEX "XpTransaction_userId_createdAt_idx" ON "XpTransaction"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "LeagueWeekEntry_weekStart_leagueTier_cohortId_weeklyXp_idx" ON "LeagueWeekEntry"("weekStart", "leagueTier", "cohortId", "weeklyXp" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "LeagueWeekEntry_weekStart_userId_key" ON "LeagueWeekEntry"("weekStart", "userId");

-- CreateIndex
CREATE INDEX "Friendship_addresseeId_status_idx" ON "Friendship"("addresseeId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Friendship_requesterId_addresseeId_key" ON "Friendship"("requesterId", "addresseeId");

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumUnit" ADD CONSTRAINT "CurriculumUnit_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "CurriculumSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurriculumLesson" ADD CONSTRAINT "CurriculumLesson_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "CurriculumUnit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserLessonProgress" ADD CONSTRAINT "UserLessonProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserLessonProgress" ADD CONSTRAINT "UserLessonProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "CurriculumLesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SolveSession" ADD CONSTRAINT "SolveSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimerSolve" ADD CONSTRAINT "TimerSolve_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimerSolve" ADD CONSTRAINT "TimerSolve_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "SolveSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAlgorithmProgress" ADD CONSTRAINT "UserAlgorithmProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAlgorithmProgress" ADD CONSTRAINT "UserAlgorithmProgress_algorithmId_fkey" FOREIGN KEY ("algorithmId") REFERENCES "Algorithm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AlgorithmDrill" ADD CONSTRAINT "AlgorithmDrill_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AlgorithmDrill" ADD CONSTRAINT "AlgorithmDrill_algorithmId_fkey" FOREIGN KEY ("algorithmId") REFERENCES "Algorithm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "Achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserDailyQuest" ADD CONSTRAINT "UserDailyQuest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserDailyQuest" ADD CONSTRAINT "UserDailyQuest_questId_fkey" FOREIGN KEY ("questId") REFERENCES "DailyQuest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInventory" ADD CONSTRAINT "UserInventory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInventory" ADD CONSTRAINT "UserInventory_shopItemId_fkey" FOREIGN KEY ("shopItemId") REFERENCES "ShopItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "XpTransaction" ADD CONSTRAINT "XpTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueWeekEntry" ADD CONSTRAINT "LeagueWeekEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Friendship" ADD CONSTRAINT "Friendship_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Friendship" ADD CONSTRAINT "Friendship_addresseeId_fkey" FOREIGN KEY ("addresseeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
