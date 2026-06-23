import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import { router } from 'expo-router';
import useGameStore from '@/store/gameStore';
import { ACHIEVEMENTS } from '@/data/lessons';
import { getNextAchievements, formatStreak } from '@/utils/gamification';
import BottomNavigation from '@/components/BottomNavigation';

const { width } = Dimensions.get('window');

export const AchievementsScreen: React.FC = () => {
  const { user, unlockedAchievements, lessonProgress } = useGameStore();
  const nextAchievements = useMemo(
    () => getNextAchievements(user, unlockedAchievements.map((a) => a.id), lessonProgress),
    [user, unlockedAchievements, lessonProgress]
  );

  // Mock leaderboard data
  const leaderboardData = [
    { id: '1', username: 'CubeKing', level: 42, xp: 21000, streak: 45 },
    { id: '2', username: 'SpeedCuber', level: 38, xp: 19000, streak: 28 },
    { id: '3', username: user?.username || 'You', level: user?.level || 5, xp: user?.totalXP || 2340, streak: user?.streak || 7, isYou: true },
    { id: '4', username: 'PuzzlePro', level: 28, xp: 14000, streak: 14 },
    { id: '5', username: 'CubeMaster', level: 25, xp: 12500, streak: 10 },
  ];

  return (
    <View style={styles.containerWrapper}>
      <View style={styles.container}>
        <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Achievements</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* Section: Unlocked Achievements */}
        {unlockedAchievements.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Unlocked</Text>
              <Text style={styles.sectionCount}>{unlockedAchievements.length}</Text>
            </View>

            <View style={styles.achievementGrid}>
              {unlockedAchievements.map((achievement) => (
                <View key={achievement.id} style={styles.achievementCard}>
                  <View style={[styles.achievementBadge, styles.unlockedBadge]}>
                    <Text style={styles.badgeText}>{achievement.icon}</Text>
                  </View>
                  <Text style={styles.achievementName}>{achievement.title}</Text>
                  <Text style={styles.achievementDesc}>{achievement.description}</Text>
                  <Text style={styles.pointsText}>+{achievement.points} pts</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Section: Next Achievements */}
        {nextAchievements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Almost There</Text>

            {nextAchievements.map((achievement) => {
              const progress = unlockedAchievements.find((a) => a.id === achievement.id)
                ? 100
                : (achievement.progress / (achievement.total || 1)) * 100;

              return (
                <View key={achievement.id} style={styles.nextAchievementCard}>
                  <View style={styles.nextAchievementLeft}>
                    <View style={styles.nextBadge}>
                      <Text style={styles.badgeText}>{achievement.icon}</Text>
                    </View>
                    <View style={styles.nextAchievementInfo}>
                      <Text style={styles.nextAchievementTitle}>{achievement.title}</Text>
                      <Text style={styles.nextAchievementDesc}>{achievement.description}</Text>
                    </View>
                  </View>
                  <View style={styles.progressInfo}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.min(progress, 100)}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressText}>
                      {achievement.progress}/{achievement.total}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Section: Leaderboard */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Leaderboard</Text>

          {leaderboardData.map((entry, index) => (
            <View
              key={entry.id}
              style={[
                styles.leaderboardRow,
                entry.isYou && styles.leaderboardRowHighlight,
              ]}
            >
              <View style={styles.rankBadge}>
                <Text style={styles.rankText}>#{index + 1}</Text>
              </View>
              <View style={styles.leaderboardInfo}>
                <Text style={styles.leaderboardName}>
                  {entry.username} {entry.isYou && '(You)'}
                </Text>
                <Text style={styles.leaderboardStats}>
                  Level {entry.level} • {Math.floor(entry.xp / 100)}k XP
                </Text>
              </View>
              <View style={styles.streakBadge}>
                <Text style={styles.streakText}>🔥 {entry.streak}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Section: Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Statistics</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statIcon}>⭐</Text>
              <Text style={styles.statLabel}>Total Points</Text>
              <Text style={styles.statValue}>
                {unlockedAchievements.reduce((sum, a) => sum + a.points, 0)}
              </Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statIcon}>🏆</Text>
              <Text style={styles.statLabel}>Achievements</Text>
              <Text style={styles.statValue}>{unlockedAchievements.length}/20</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statIcon}>🔥</Text>
              <Text style={styles.statLabel}>Current Streak</Text>
              <Text style={styles.statValue}>{user?.streak || 0} days</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statIcon}>📈</Text>
              <Text style={styles.statLabel}>Total XP</Text>
              <Text style={styles.statValue}>{Math.floor((user?.totalXP || 0) / 100)}k</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
      </View>
      <BottomNavigation activeRoute="/achievements" />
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
    paddingTop: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  sectionCount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF6B9D',
  },
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  achievementCard: {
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
  achievementBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#FFF5FA',
  },
  unlockedBadge: {
    backgroundColor: '#E8F5FF',
    borderWidth: 2,
    borderColor: '#00D4FF',
  },
  badgeText: {
    fontSize: 32,
  },
  achievementName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 4,
  },
  achievementDesc: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 16,
  },
  pointsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF6B9D',
  },
  nextAchievementCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  nextAchievementLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  nextBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  nextAchievementInfo: {
    flex: 1,
  },
  nextAchievementTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  nextAchievementDesc: {
    fontSize: 11,
    color: '#999',
  },
  progressInfo: {
    width: 80,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E8E8E8',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF6B9D',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 10,
    color: '#999',
    textAlign: 'right',
    fontWeight: '600',
  },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  leaderboardRowHighlight: {
    backgroundColor: '#FFF5FA',
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B9D',
  },
  rankBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
  },
  leaderboardInfo: {
    flex: 1,
  },
  leaderboardName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  leaderboardStats: {
    fontSize: 11,
    color: '#999',
  },
  streakBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFE8F3',
    borderRadius: 8,
  },
  streakText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF6B9D',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statBox: {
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
  statLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF6B9D',
  },
});

export default AchievementsScreen;
