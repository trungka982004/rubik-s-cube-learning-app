import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import useGameStore from '@/store/gameStore';
import { ACHIEVEMENTS } from '@/data/lessons';
import BottomNavigation from '@/components/BottomNavigation';

const { width } = Dimensions.get('window');

export const ProfileScreen: React.FC = () => {
  const { user, unlockedAchievements, lessonProgress } = useGameStore();

  useEffect(() => {
    // Demo: set a sample user if not exists
    if (!user) {
      useGameStore.setState({
        user: {
          id: 'user-1',
          username: 'CubeMaster',
          email: 'user@rubiks.com',
          level: 5,
          totalXP: 2340,
          streak: 7,
          lastActiveDate: new Date().toISOString(),
          createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        userStats: {
          userId: 'user-1',
          lessonsCompleted: 3,
          totalPracticeTime: 4500,
          bestTime: 6700,
          currentStreak: 7,
          longestStreak: 14,
          achievements: unlockedAchievements.map((a) => a.id),
        },
      });
    }
  }, []);

  const completedLessonsCount = lessonProgress.filter((p) => p.completed).length;
  const totalXP = user?.totalXP || 0;
  const nextLevelXP = (user?.level || 1) * 500;
  const xpProgress = ((totalXP % 500) / 500) * 100;

  const handleViewAchievements = () => {
    router.push('/achievements');
  };

  const LevelBadge = ({ level }: { level: number }) => {
    const colors = ['#FFD700', '#C0C0C0', '#CD7F32', '#FF6B9D', '#00D4FF', '#4CAF50'];
    const color = colors[Math.min(level - 1, colors.length - 1)];
    return (
      <View style={[styles.levelBadge, { backgroundColor: color }]}>
        <Text style={styles.levelNumber}>{level}</Text>
      </View>
    );
  };

  return (
    <View style={styles.containerWrapper}>
      <View style={styles.container}>
        <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        {user && (
          <View style={styles.profileHeader}>
            <View style={styles.userInfoRow}>
              <View>
                <Text style={styles.username}>{user.username}</Text>
                <Text style={styles.email}>{user.email}</Text>
              </View>
              <LevelBadge level={user.level} />
            </View>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCell}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statValue}>{user?.streak || 0}</Text>
            <Text style={styles.statName}>Streak</Text>
          </View>
          <View style={styles.statCell}>
            <Text style={styles.statIcon}>⭐</Text>
            <Text style={styles.statValue}>{completedLessonsCount}</Text>
            <Text style={styles.statName}>Lessons</Text>
          </View>
          <View style={styles.statCell}>
            <Text style={styles.statIcon}>✨</Text>
            <Text style={styles.statValue}>{Math.floor((totalXP / 100) || 0)}</Text>
            <Text style={styles.statName}>XP</Text>
          </View>
          <View style={styles.statCell}>
            <Text style={styles.statIcon}>🏆</Text>
            <Text style={styles.statValue}>{unlockedAchievements.length}</Text>
            <Text style={styles.statName}>Achievements</Text>
          </View>
        </View>

        {/* Level Progress */}
        {user && (
          <View style={styles.progressSection}>
            <Text style={styles.sectionTitle}>Level Progress</Text>
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Level {user.level}</Text>
                <Text style={styles.progressLabel}>{totalXP % 500}/500 XP</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${xpProgress}%` }]} />
              </View>
              <Text style={styles.progressSubtext}>
                {500 - (totalXP % 500)} XP until next level
              </Text>
            </View>
          </View>
        )}

        {/* Achievements */}
        <View style={styles.achievementsSection}>
          <Text style={styles.sectionTitle}>Achievements</Text>

          {unlockedAchievements.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Complete lessons and challenges to unlock achievements!</Text>
            </View>
          ) : (
            <View style={styles.achievementGrid}>
              {unlockedAchievements.map((achievement) => (
                <View key={achievement.id} style={styles.achievementBadge}>
                  <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                  <Text style={styles.achievementTitle}>{achievement.title}</Text>
                  <Text style={styles.achievementPoints}>+{achievement.points} pts</Text>
                </View>
              ))}
            </View>
          )}

          {/* Locked Achievements */}
          <Text style={styles.sectionSubtitle}>Coming Soon</Text>
          <View style={styles.achievementGrid}>
            {ACHIEVEMENTS.filter((a) => !unlockedAchievements.find((ua) => ua.id === a.id))
              .slice(0, 3)
              .map((achievement) => (
                <View key={achievement.id} style={[styles.achievementBadge, styles.lockedBadge]}>
                  <Text style={styles.lockedIcon}>🔒</Text>
                  <Text style={styles.achievementTitle}>{achievement.title}</Text>
                  <Text style={styles.achievementDescription}>{achievement.description}</Text>
                </View>
              ))}
          </View>

          <TouchableOpacity style={styles.viewAllButton} onPress={handleViewAchievements}>
            <Text style={styles.viewAllButtonText}>View All Achievements</Text>
          </TouchableOpacity>
        </View>

        {/* Learning Statistics */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Learning Statistics</Text>

          <View style={styles.statCard}>
            <Text style={styles.statCardTitle}>Total Learning Time</Text>
            <Text style={styles.statCardValue}>
              {Math.floor(((user?.totalXP || 0) / 50) * 10)} hours
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statCardTitle}>Joined</Text>
            <Text style={styles.statCardValue}>
              {user
                ? new Date(user.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'N/A'}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statCardTitle}>Last Active</Text>
            <Text style={styles.statCardValue}>Today</Text>
          </View>
        </View>

        {/* Goals Section */}
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Current Goals</Text>

          <View style={styles.goalCard}>
            <Text style={styles.goalTitle}>Reach Level 10</Text>
            <View style={styles.goalProgress}>
              <View style={[styles.goalFill, { width: '50%' }]} />
            </View>
            <Text style={styles.goalText}>Level {user?.level || 1}/10</Text>
          </View>

          <View style={styles.goalCard}>
            <Text style={styles.goalTitle}>Complete All Lessons</Text>
            <View style={styles.goalProgress}>
              <View style={[styles.goalFill, { width: `${(completedLessonsCount / 8) * 100}%` }]} />
            </View>
            <Text style={styles.goalText}>{completedLessonsCount}/8 lessons</Text>
          </View>

          <View style={styles.goalCard}>
            <Text style={styles.goalTitle}>7-Day Streak</Text>
            <View style={styles.goalProgress}>
              <View style={[styles.goalFill, { width: `${((user?.streak || 0) / 7) * 100}%` }]} />
            </View>
            <Text style={styles.goalText}>{user?.streak || 0}/7 days</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
      </View>
      <BottomNavigation activeRoute="/profile" />
    </View>
  );
};

const styles = StyleSheet.create({
  containerWrapper: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  backButton: {
    fontSize: 16,
    color: '#FF6B9D',
    fontWeight: '600',
    width: 60,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  profileHeader: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  userInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  username: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  email: {
    fontSize: 13,
    color: '#666',
  },
  levelBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  levelNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCell: {
    width: (width - 52) / 2,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FF6B9D',
    marginBottom: 4,
  },
  statName: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  progressSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  progressCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF6B9D',
    borderRadius: 4,
  },
  progressSubtext: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  achievementsSection: {
    marginBottom: 24,
  },
  emptyState: {
    backgroundColor: '#E8F5FF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 13,
    color: '#0066CC',
    textAlign: 'center',
    lineHeight: 20,
  },
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  achievementBadge: {
    width: (width - 52) / 2,
    backgroundColor: '#FFF5FA',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF6B9D',
  },
  lockedBadge: {
    backgroundColor: '#F5F5F5',
    borderColor: '#DDD',
  },
  achievementIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  lockedIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  achievementTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 4,
  },
  achievementPoints: {
    fontSize: 11,
    color: '#FF6B9D',
    fontWeight: '600',
  },
  achievementDescription: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  statsSection: {
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  statCardTitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  statCardValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF6B9D',
  },
  goalsSection: {
    marginBottom: 24,
  },
  goalCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  goalTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  goalProgress: {
    height: 6,
    backgroundColor: '#E8E8E8',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  goalFill: {
    height: '100%',
    backgroundColor: '#00D4FF',
    borderRadius: 3,
  },
  goalText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  viewAllButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FF6B9D',
    borderRadius: 12,
    alignItems: 'center',
  },
  viewAllButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
});

export default ProfileScreen;
