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
import { ACHIEVEMENTS } from '@/data/lessons';
import BottomNavigation from '@/components/BottomNavigation';

const { width } = Dimensions.get('window');

// ─── Design tokens ────────────────────────────────────────────────────
const DUO_GREEN = '#58CC02';
const DUO_GREEN_DARK = '#4CAF00';
const DUO_BLUE = '#1CB0F6';
const DUO_ORANGE = '#FF9600';
const DUO_GOLD = '#FFD900';
const DUO_PURPLE = '#CE82FF';
const BG_DARK = '#131F24';
const BG_CARD = '#1F2D38';
const BG_CARD_BORDER = '#2A3F4F';
const TEXT_LIGHT = '#FFFFFF';
const TEXT_MUTED = '#9DA5A8';
// ──────────────────────────────────────────────────────────────────────

export const ProfileScreen: React.FC = () => {
  const { user, unlockedAchievements, lessonProgress } = useGameStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const ringAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Seed demo user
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

    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(ringAnim, { toValue: 1, duration: 1000, useNativeDriver: false }),
    ]).start();
  }, []);

  const completedLessonsCount = lessonProgress.filter((p) => p.completed).length;
  const totalXP = user?.totalXP || 0;
  const xpInLevel = totalXP % 500;
  const xpProgress = xpInLevel / 500;

  // Initials avatar from username
  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : 'CU';

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { if (router.canGoBack()) router.back(); else router.replace('/learn'); }} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerSub}>CUBER PROFILE</Text>
          <Text style={styles.headerTitle}>My Stats</Text>
        </View>
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => {}}
        >
          <Text style={styles.settingsBtnText}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* ── Avatar Hero ── */}
          {user && (
            <View style={styles.avatarSection}>
              {/* Avatar circle */}
              <View style={styles.avatarRingOuter}>
                <View style={styles.avatarRingInner}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarInitials}>{initials}</Text>
                  </View>
                </View>
                {/* Level badge */}
                <View style={styles.levelBadge}>
                  <Text style={styles.levelBadgeText}>Lv.{user.level}</Text>
                </View>
              </View>

              <Text style={styles.usernameText}>{user.username}</Text>
              <Text style={styles.emailText}>{user.email}</Text>

              {/* Status pill */}
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>🧩 PRO CUBER</Text>
              </View>
            </View>
          )}

          {/* ── XP Progress Bar ── */}
          {user && (
            <View style={styles.xpCard}>
              <View style={styles.xpCardTop}>
                <View>
                  <Text style={styles.xpCardSub}>LEVEL {user.level}</Text>
                  <Text style={styles.xpCardTitle}>XP Progress</Text>
                </View>
                <View style={styles.xpAmountBadge}>
                  <Text style={styles.xpAmountText}>⚡ {xpInLevel} / 500</Text>
                </View>
              </View>
              <View style={styles.xpBarTrack}>
                <Animated.View
                  style={[
                    styles.xpBarFill,
                    {
                      width: ringAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', `${Math.round(xpProgress * 100)}%`],
                      }) as any,
                    },
                  ]}
                />
              </View>
              <Text style={styles.xpBarSub}>
                {500 - xpInLevel} XP to reach Level {user.level + 1}
              </Text>
            </View>
          )}

          {/* ── Stats Row ── */}
          <View style={styles.statsRow}>
            <View style={[styles.statChip, { borderTopColor: DUO_ORANGE }]}>
              <Text style={styles.statChipEmoji}>🔥</Text>
              <Text style={styles.statChipValue}>{user?.streak ?? 0}</Text>
              <Text style={styles.statChipLabel}>Day Streak</Text>
            </View>
            <View style={[styles.statChip, { borderTopColor: DUO_GREEN }]}>
              <Text style={styles.statChipEmoji}>📗</Text>
              <Text style={styles.statChipValue}>{completedLessonsCount}/8</Text>
              <Text style={styles.statChipLabel}>Lessons</Text>
            </View>
            <View style={[styles.statChip, { borderTopColor: DUO_GOLD }]}>
              <Text style={styles.statChipEmoji}>⚡</Text>
              <Text style={styles.statChipValue}>{totalXP}</Text>
              <Text style={styles.statChipLabel}>Total XP</Text>
            </View>
            <View style={[styles.statChip, { borderTopColor: DUO_PURPLE }]}>
              <Text style={styles.statChipEmoji}>🏆</Text>
              <Text style={styles.statChipValue}>{unlockedAchievements.length}</Text>
              <Text style={styles.statChipLabel}>Trophies</Text>
            </View>
          </View>

          {/* ── Achievements showcase ── */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Achievements</Text>
            <TouchableOpacity onPress={() => router.push('/achievements')}>
              <Text style={styles.sectionViewAll}>View all →</Text>
            </TouchableOpacity>
          </View>

          {unlockedAchievements.length === 0 ? (
            <View style={styles.emptyAchCard}>
              <Text style={styles.emptyAchEmoji}>🔒</Text>
              <Text style={styles.emptyAchTitle}>No trophies yet</Text>
              <Text style={styles.emptyAchDesc}>Complete lessons and practice sessions to unlock achievements!</Text>
              <TouchableOpacity
                style={styles.emptyAchCTA}
                onPress={() => router.push('/lessons')}
              >
                <Text style={styles.emptyAchCTAText}>Start Learning →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.achievementsGrid}>
              {unlockedAchievements.slice(0, 4).map((ach) => (
                <View key={ach.id} style={styles.achCard}>
                  <View style={styles.achIconWrap}>
                    <Text style={styles.achIcon}>{ach.icon}</Text>
                  </View>
                  <Text style={styles.achTitle} numberOfLines={2}>{ach.title}</Text>
                  <View style={styles.achXpBadge}>
                    <Text style={styles.achXpText}>+{ach.points} XP</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* ── Active Goals ── */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Goals</Text>
          </View>

          <View style={styles.goalsSection}>
            {/* Goal: Reach Level 10 */}
            <GoalCard
              icon="⭐"
              title="Reach Level 10"
              progress={user?.level ?? 0}
              total={10}
              color={DUO_GOLD}
              suffix="levels"
            />
            {/* Goal: Complete all lessons */}
            <GoalCard
              icon="📗"
              title="Complete All Lessons"
              progress={completedLessonsCount}
              total={8}
              color={DUO_GREEN}
              suffix="lessons"
            />
            {/* Goal: 30-day streak */}
            <GoalCard
              icon="🔥"
              title="30-Day Streak"
              progress={user?.streak ?? 0}
              total={30}
              color={DUO_ORANGE}
              suffix="days"
            />
          </View>

          <View style={{ height: 32 }} />
        </Animated.View>
      </ScrollView>

      <BottomNavigation activeRoute="/profile" />
    </View>
  );
};

// ── Goal card sub-component ──────────────────────────────────────────────
const GoalCard = ({
  icon,
  title,
  progress,
  total,
  color,
  suffix,
}: {
  icon: string;
  title: string;
  progress: number;
  total: number;
  color: string;
  suffix: string;
}) => {
  const pct = Math.min(Math.round((progress / total) * 100), 100);
  return (
    <View style={goalStyles.card}>
      <View style={goalStyles.top}>
        <View style={[goalStyles.iconWrap, { backgroundColor: `${color}18` }]}>
          <Text style={goalStyles.icon}>{icon}</Text>
        </View>
        <View style={goalStyles.info}>
          <Text style={goalStyles.title}>{title}</Text>
          <Text style={goalStyles.sub}>
            {progress}/{total} {suffix}
          </Text>
        </View>
        <Text style={[goalStyles.pct, { color }]}>{pct}%</Text>
      </View>
      <View style={goalStyles.barTrack}>
        <View style={[goalStyles.barFill, { width: `${pct}%` as any, backgroundColor: color }]} />
      </View>
    </View>
  );
};

const goalStyles = StyleSheet.create({
  card: {
    backgroundColor: BG_CARD,
    borderRadius: 18,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 22 },
  info: { flex: 1 },
  title: { fontSize: 14, fontWeight: '800', color: TEXT_LIGHT, marginBottom: 2 },
  sub: { fontSize: 12, color: TEXT_MUTED, fontWeight: '600' },
  pct: { fontSize: 16, fontWeight: '900' },
  barTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 4 },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG_DARK },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: BG_DARK,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: BG_CARD,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  backText: { fontSize: 18, color: TEXT_LIGHT, fontWeight: '700' },
  headerSub: {
    fontSize: 9,
    fontWeight: '900',
    color: DUO_PURPLE,
    letterSpacing: 1.5,
    marginBottom: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '900', color: TEXT_LIGHT },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: BG_CARD,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  settingsBtnText: { fontSize: 18 },

  scroll: { flex: 1 },

  // ── Avatar ──
  avatarSection: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 4,
    paddingHorizontal: 20,
  },
  avatarRingOuter: {
    position: 'relative',
    marginBottom: 16,
  },
  avatarRingInner: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 4,
    borderColor: DUO_GREEN,
    padding: 4,
    shadowColor: DUO_GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  avatarCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
    backgroundColor: '#1A3A2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 36,
    fontWeight: '900',
    color: DUO_GREEN,
  },
  levelBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: DUO_GOLD,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 2,
    borderColor: BG_DARK,
  },
  levelBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#2A1A00',
  },
  usernameText: {
    fontSize: 26,
    fontWeight: '900',
    color: TEXT_LIGHT,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  emailText: {
    fontSize: 13,
    color: TEXT_MUTED,
    fontWeight: '600',
    marginBottom: 12,
  },
  statusPill: {
    backgroundColor: 'rgba(88,204,2,0.12)',
    borderWidth: 1.5,
    borderColor: DUO_GREEN,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 8,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '900',
    color: DUO_GREEN,
    letterSpacing: 0.5,
  },

  // ── XP Card ──
  xpCard: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: BG_CARD,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  xpCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  xpCardSub: {
    fontSize: 9,
    fontWeight: '900',
    color: DUO_GOLD,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  xpCardTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: TEXT_LIGHT,
  },
  xpAmountBadge: {
    backgroundColor: 'rgba(255,217,0,0.12)',
    borderWidth: 1,
    borderColor: DUO_GOLD,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  xpAmountText: {
    fontSize: 13,
    fontWeight: '900',
    color: DUO_GOLD,
  },
  xpBarTrack: {
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 7,
    overflow: 'hidden',
    marginBottom: 8,
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: DUO_GOLD,
    borderRadius: 7,
    shadowColor: DUO_GOLD,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  xpBarSub: {
    fontSize: 12,
    color: TEXT_MUTED,
    fontWeight: '700',
  },

  // ── Stats Row ──
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  statChip: {
    flex: 1,
    backgroundColor: BG_CARD,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  statChipEmoji: { fontSize: 20, marginBottom: 4 },
  statChipValue: {
    fontSize: 15,
    fontWeight: '900',
    color: TEXT_LIGHT,
    marginBottom: 2,
  },
  statChipLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: TEXT_MUTED,
    textAlign: 'center',
  },

  // ── Section header ──
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: TEXT_LIGHT,
  },
  sectionViewAll: {
    fontSize: 13,
    fontWeight: '800',
    color: DUO_BLUE,
  },

  // ── Empty state ──
  emptyAchCard: {
    marginHorizontal: 16,
    backgroundColor: BG_CARD,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  emptyAchEmoji: { fontSize: 44, marginBottom: 12 },
  emptyAchTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: TEXT_LIGHT,
    marginBottom: 6,
  },
  emptyAchDesc: {
    fontSize: 13,
    color: TEXT_MUTED,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  emptyAchCTA: {
    backgroundColor: DUO_GREEN,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderBottomWidth: 3,
    borderBottomColor: DUO_GREEN_DARK,
  },
  emptyAchCTAText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#fff',
  },

  // ── Achievements grid ──
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 10,
  },
  achCard: {
    width: (width - 52) / 2,
    backgroundColor: BG_CARD,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: DUO_GOLD,
  },
  achIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,217,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: DUO_GOLD,
  },
  achIcon: { fontSize: 28 },
  achTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: TEXT_LIGHT,
    textAlign: 'center',
    marginBottom: 6,
    lineHeight: 18,
  },
  achXpBadge: {
    backgroundColor: 'rgba(255,217,0,0.15)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  achXpText: {
    fontSize: 10,
    fontWeight: '900',
    color: DUO_GOLD,
  },

  // ── Goals ──
  goalsSection: { paddingHorizontal: 16 },
});

export default ProfileScreen;
