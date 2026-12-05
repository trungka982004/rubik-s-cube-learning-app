import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import useGameStore from '@/store/gameStore';
import BottomNavigation from '@/components/BottomNavigation';

const { width } = Dimensions.get('window');

// ─── Design tokens ────────────────────────────────────────────────────
const DUO_GREEN = '#58CC02';
const DUO_GREEN_DARK = '#4CAF00';
const DUO_BLUE = '#1CB0F6';
const DUO_ORANGE = '#FF9600';
const DUO_RED = '#FF4B4B';
const DUO_GOLD = '#FFD900';
const DUO_PURPLE = '#CE82FF';
const BG_DARK = '#131F24';
const BG_CARD = '#1F2D38';
const BG_CARD_BORDER = '#2A3F4F';
const TEXT_LIGHT = '#FFFFFF';
const TEXT_MUTED = '#9DA5A8';
// ──────────────────────────────────────────────────────────────────────

const TIPS = [
  '💡 Always solve the white cross relative to center colors!',
  '💡 Use the CFOP method to get under 2 minutes consistently.',
  '💡 Finger tricks reduce your solve time dramatically — practice slow first.',
  '💡 Memorize the 2-look OLL patterns before moving to full OLL.',
];

export const HomeScreen: React.FC = () => {
  const { user, lessonProgress } = useGameStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const tipIndex = useRef(0).current;

  // Seed demo user on first load
  useEffect(() => {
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
          lessonsCompleted: 0,
          totalPracticeTime: 4500,
          bestTime: 6700,
          currentStreak: 7,
          longestStreak: 14,
          achievements: [],
        },
      });
    }
  }, []);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // Pulsing glow on CTA
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const completedCount = lessonProgress.filter((p) => p.completed).length;
  const nextLessonIndex = Math.min(completedCount, 7);

  // Week streak display
  const WEEK_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const streakDays = user?.streak ?? 0;
  const today = new Date().getDay(); // 0=Sunday

  return (
    <View style={styles.root}>
      {/* ── Top Status Bar ── */}
      <View style={styles.statusBar}>
        {/* Streak */}
        <View style={styles.statusChip}>
          <Text style={styles.statusChipEmoji}>🔥</Text>
          <Text style={[styles.statusChipValue, { color: DUO_ORANGE }]}>
            {user?.streak ?? 0}
          </Text>
        </View>

        {/* Logo */}
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>RUBIK'S</Text>
          <View style={styles.logoAccent} />
        </View>

        {/* XP */}
        <View style={styles.statusChip}>
          <Text style={styles.statusChipEmoji}>⚡</Text>
          <Text style={[styles.statusChipValue, { color: DUO_GOLD }]}>
            {user?.totalXP ?? 0}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* ── Hero greeting ── */}
          <View style={styles.heroSection}>
            <Text style={styles.heroEmoji}>🧩</Text>
            <Text style={styles.heroTitle}>
              {user ? `Hey, ${user.username}! 👋` : "Let's Solve It! 🎯"}
            </Text>
            <Text style={styles.heroSubtitle}>
              {completedCount === 0
                ? 'Start your first lesson and begin your cubing journey!'
                : `You've completed ${completedCount} lesson${completedCount > 1 ? 's' : ''} • Keep it up!`}
            </Text>
          </View>

          {/* ── Daily Streak Card ── */}
          <View style={styles.streakCard}>
            <View style={styles.streakCardHeader}>
              <Text style={styles.streakCardTitle}>🔥 Daily Streak</Text>
              <View style={styles.streakCountBadge}>
                <Text style={styles.streakCountText}>{streakDays} days</Text>
              </View>
            </View>
            <View style={styles.weekRow}>
              {WEEK_DAYS.map((day, i) => {
                const isToday = i === today;
                const isFilled = i <= today && i >= today - streakDays + 1;
                return (
                  <View key={i} style={styles.dayWrap}>
                    <View
                      style={[
                        styles.dayCircle,
                        isFilled && styles.dayCircleFilled,
                        isToday && styles.dayCircleToday,
                      ]}
                    >
                      {isFilled ? (
                        <Text style={styles.dayCheckmark}>✓</Text>
                      ) : (
                        <Text style={styles.dayLabel}>{day}</Text>
                      )}
                    </View>
                    <Text style={[styles.dayText, isToday && styles.dayTextToday]}>
                      {day}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* ── Daily Challenge ── */}
          <View style={styles.challengeCard}>
            <View style={styles.challengeLeft}>
              <Text style={styles.challengeLabel}>DAILY CHALLENGE</Text>
              <Text style={styles.challengeTitle}>Master the Yellow Cross!</Text>
              <Text style={styles.challengeDesc}>Complete Lesson 5 to earn bonus XP</Text>
            </View>
            <View style={styles.challengeRight}>
              <View style={styles.xpBadge}>
                <Text style={styles.xpBadgeIcon}>⚡</Text>
                <Text style={styles.xpBadgeText}>+50 XP</Text>
              </View>
            </View>
          </View>

          {/* ── Continue CTA ── */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={styles.continueCTA}
              onPress={() => router.push('/lessons')}
              activeOpacity={0.88}
            >
              <Text style={styles.continueCTALabel}>
                {completedCount === 0 ? '🚀 START LEARNING' : '📖 CONTINUE LEARNING'}
              </Text>
              <Text style={styles.continueCTALesson}>
                Lesson {nextLessonIndex + 1} →
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* ── Quick Stats Grid ── */}
          {user && (
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { borderTopColor: DUO_ORANGE }]}>
                <Text style={styles.statEmoji}>🔥</Text>
                <Text style={styles.statValue}>{user.streak}</Text>
                <Text style={styles.statLabel}>Streak</Text>
              </View>
              <View style={[styles.statCard, { borderTopColor: DUO_GREEN }]}>
                <Text style={styles.statEmoji}>📗</Text>
                <Text style={styles.statValue}>{completedCount}/8</Text>
                <Text style={styles.statLabel}>Lessons</Text>
              </View>
              <View style={[styles.statCard, { borderTopColor: DUO_GOLD }]}>
                <Text style={styles.statEmoji}>⚡</Text>
                <Text style={styles.statValue}>{user.totalXP}</Text>
                <Text style={styles.statLabel}>Total XP</Text>
              </View>
              <View style={[styles.statCard, { borderTopColor: DUO_PURPLE }]}>
                <Text style={styles.statEmoji}>🎖️</Text>
                <Text style={styles.statValue}>Lv.{user.level}</Text>
                <Text style={styles.statLabel}>Level</Text>
              </View>
            </View>
          )}

          {/* ── Quick Actions ── */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsRow}>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: '#1A3A2E' }]}
              onPress={() => router.push('/lessons')}
              activeOpacity={0.8}
            >
              <Text style={styles.quickActionIcon}>📚</Text>
              <Text style={[styles.quickActionText, { color: DUO_GREEN }]}>Lessons</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: '#1A2D3D' }]}
              onPress={() => router.push('/practice')}
              activeOpacity={0.8}
            >
              <Text style={styles.quickActionIcon}>⏱️</Text>
              <Text style={[styles.quickActionText, { color: DUO_BLUE }]}>Timer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: '#2D2A1A' }]}
              onPress={() => router.push('/achievements')}
              activeOpacity={0.8}
            >
              <Text style={styles.quickActionIcon}>🏆</Text>
              <Text style={[styles.quickActionText, { color: DUO_GOLD }]}>Trophies</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: '#2D1A2D' }]}
              onPress={() => router.push('/profile')}
              activeOpacity={0.8}
            >
              <Text style={styles.quickActionIcon}>👤</Text>
              <Text style={[styles.quickActionText, { color: DUO_PURPLE }]}>Profile</Text>
            </TouchableOpacity>
          </View>

          {/* ── Pro Tip ── */}
          <View style={styles.tipCard}>
            <Text style={styles.tipTitle}>PRO TIP</Text>
            <Text style={styles.tipText}>{TIPS[0]}</Text>
          </View>

          <View style={{ height: 32 }} />
        </Animated.View>
      </ScrollView>

      <BottomNavigation activeRoute="/" />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG_DARK,
  },

  // ── Status Bar ──
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: BG_DARK,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BG_CARD,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  statusChipEmoji: { fontSize: 16 },
  statusChipValue: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  logoBadge: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: '900',
    color: TEXT_LIGHT,
    letterSpacing: 1.5,
  },
  logoAccent: {
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: DUO_GREEN,
    marginTop: 3,
  },

  scroll: { flex: 1 },

  // ── Hero ──
  heroSection: {
    alignItems: 'center',
    paddingTop: 28,
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  heroEmoji: { fontSize: 56, marginBottom: 12 },
  heroTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: TEXT_LIGHT,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 14,
    color: TEXT_MUTED,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '600',
    marginBottom: 8,
  },

  // ── Streak Card ──
  streakCard: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: BG_CARD,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  streakCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  streakCardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: TEXT_LIGHT,
  },
  streakCountBadge: {
    backgroundColor: 'rgba(255,150,0,0.18)',
    borderWidth: 1,
    borderColor: DUO_ORANGE,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  streakCountText: {
    fontSize: 12,
    fontWeight: '800',
    color: DUO_ORANGE,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  dayWrap: { alignItems: 'center', gap: 4 },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleFilled: {
    backgroundColor: DUO_ORANGE,
    borderColor: DUO_ORANGE,
  },
  dayCircleToday: {
    borderColor: DUO_ORANGE,
  },
  dayCheckmark: { fontSize: 14, color: '#fff', fontWeight: '900' },
  dayLabel: { fontSize: 12, color: TEXT_MUTED, fontWeight: '700' },
  dayText: { fontSize: 10, color: TEXT_MUTED, fontWeight: '700' },
  dayTextToday: { color: DUO_ORANGE },

  // ── Daily Challenge ──
  challengeCard: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: '#1A2F3D',
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: DUO_BLUE,
  },
  challengeLeft: { flex: 1 },
  challengeLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: DUO_BLUE,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: TEXT_LIGHT,
    marginBottom: 4,
  },
  challengeDesc: {
    fontSize: 12,
    color: TEXT_MUTED,
    fontWeight: '600',
  },
  challengeRight: { marginLeft: 12 },
  xpBadge: {
    backgroundColor: 'rgba(255,217,0,0.15)',
    borderWidth: 1.5,
    borderColor: DUO_GOLD,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  xpBadgeIcon: { fontSize: 20, marginBottom: 2 },
  xpBadgeText: {
    fontSize: 13,
    fontWeight: '900',
    color: DUO_GOLD,
  },

  // ── Continue CTA ──
  continueCTA: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: DUO_GREEN,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: DUO_GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
    borderBottomWidth: 4,
    borderBottomColor: '#4CAF00',
  },
  continueCTALabel: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 0.5,
  },
  continueCTALesson: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '700',
    marginTop: 3,
  },

  // ── Stats Grid ──
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: BG_CARD,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  statEmoji: { fontSize: 22, marginBottom: 6 },
  statValue: {
    fontSize: 17,
    fontWeight: '900',
    color: TEXT_LIGHT,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: TEXT_MUTED,
    letterSpacing: 0.2,
  },

  // ── Section title ──
  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: TEXT_LIGHT,
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
    letterSpacing: 0.2,
  },

  // ── Quick Actions ──
  quickActionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
  },
  quickAction: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  quickActionIcon: { fontSize: 22, marginBottom: 6 },
  quickActionText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  // ── Tip Card ──
  tipCard: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: BG_CARD,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
    borderLeftWidth: 4,
    borderLeftColor: DUO_BLUE,
  },
  tipTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: DUO_BLUE,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  tipText: {
    fontSize: 14,
    color: TEXT_LIGHT,
    fontWeight: '700',
    lineHeight: 22,
  },
});

export default HomeScreen;
