import React, { useMemo } from 'react';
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
import { getNextAchievements } from '@/utils/gamification';
import BottomNavigation from '@/components/BottomNavigation';

const { width } = Dimensions.get('window');

// ─── Design tokens ────────────────────────────────────────────────────
const DUO_GREEN = '#58CC02';
const DUO_GREEN_DARK = '#4CAF00';
const DUO_BLUE = '#1CB0F6';
const DUO_ORANGE = '#FF9600';
const DUO_GOLD = '#FFD900';
const DUO_PURPLE = '#CE82FF';
const DUO_RED = '#FF4B4B';
const BG_DARK = '#131F24';
const BG_CARD = '#1F2D38';
const BG_CARD_BORDER = '#2A3F4F';
const TEXT_LIGHT = '#FFFFFF';
const TEXT_MUTED = '#9DA5A8';
// ──────────────────────────────────────────────────────────────────────

const LEADERBOARD = [
  { id: '1', username: 'CubeKing', level: 42, xp: 21000, streak: 45, medal: '🥇', color: '#FFD700' },
  { id: '2', username: 'SpeedCuber', level: 38, xp: 19000, streak: 28, medal: '🥈', color: '#C0C0C0' },
  { id: '3', username: 'PuzzlePro', level: 28, xp: 14000, streak: 14, medal: '🥉', color: '#CD7F32' },
  { id: '4', username: 'CubeWizard', level: 22, xp: 11000, streak: 9 },
  { id: '5', username: 'TwistyMind', level: 18, xp: 9000, streak: 5 },
];

export const AchievementsScreen: React.FC = () => {
  const { user, unlockedAchievements, lessonProgress } = useGameStore();
  const nextAchievements = useMemo(
    () => getNextAchievements(user, unlockedAchievements.map((a) => a.id), lessonProgress),
    [user, unlockedAchievements, lessonProgress]
  );

  const leaderboard = [
    ...LEADERBOARD.slice(0, 2),
    {
      id: 'me',
      username: user?.username || 'You',
      level: user?.level || 5,
      xp: user?.totalXP || 2340,
      streak: user?.streak || 7,
      medal: '🥉',
      color: '#CD7F32',
      isYou: true,
    },
    ...LEADERBOARD.slice(3),
  ];

  const totalTrophyPoints = unlockedAchievements.reduce((sum, a) => sum + a.points, 0);

  return (
    <View style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { if (router.canGoBack()) router.back(); else router.replace('/learn'); }} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerSub}>HALL OF FAME</Text>
          <Text style={styles.headerTitle}>Trophies</Text>
        </View>
        <View style={styles.trophyCountBadge}>
          <Text style={styles.trophyCountText}>
            🏆 {unlockedAchievements.length}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Trophy Stats Row ── */}
        <View style={styles.trophyStatsRow}>
          <View style={[styles.trophyStat, { borderTopColor: DUO_GOLD }]}>
            <Text style={styles.trophyStatEmoji}>⭐</Text>
            <Text style={[styles.trophyStatValue, { color: DUO_GOLD }]}>{totalTrophyPoints}</Text>
            <Text style={styles.trophyStatLabel}>Trophy XP</Text>
          </View>
          <View style={[styles.trophyStat, { borderTopColor: DUO_PURPLE }]}>
            <Text style={styles.trophyStatEmoji}>🏆</Text>
            <Text style={[styles.trophyStatValue, { color: DUO_PURPLE }]}>
              {unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </Text>
            <Text style={styles.trophyStatLabel}>Unlocked</Text>
          </View>
          <View style={[styles.trophyStat, { borderTopColor: DUO_ORANGE }]}>
            <Text style={styles.trophyStatEmoji}>🔥</Text>
            <Text style={[styles.trophyStatValue, { color: DUO_ORANGE }]}>
              {user?.streak ?? 0}
            </Text>
            <Text style={styles.trophyStatLabel}>Streak</Text>
          </View>
          <View style={[styles.trophyStat, { borderTopColor: DUO_GREEN }]}>
            <Text style={styles.trophyStatEmoji}>📈</Text>
            <Text style={[styles.trophyStatValue, { color: DUO_GREEN }]}>
              {user?.totalXP ?? 0}
            </Text>
            <Text style={styles.trophyStatLabel}>Total XP</Text>
          </View>
        </View>

        {/* ── Unlocked Achievements ── */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>🏆 Unlocked</Text>
            {unlockedAchievements.length > 0 && (
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{unlockedAchievements.length}</Text>
              </View>
            )}
          </View>
        </View>

        {unlockedAchievements.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🔒</Text>
            <Text style={styles.emptyTitle}>No trophies yet</Text>
            <Text style={styles.emptyDesc}>Complete lessons and practice sessions to unlock achievements!</Text>
          </View>
        ) : (
          <View style={styles.achievementsGrid}>
            {unlockedAchievements.map((ach) => (
              <View key={ach.id} style={styles.achCard}>
                <View style={styles.achIconRing}>
                  <Text style={styles.achIcon}>{ach.icon}</Text>
                </View>
                <Text style={styles.achName} numberOfLines={2}>{ach.title}</Text>
                <Text style={styles.achDesc} numberOfLines={2}>{ach.description}</Text>
                <View style={styles.achXpBadge}>
                  <Text style={styles.achXpText}>+{ach.points} XP</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── Next Achievements ── */}
        {nextAchievements.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🎯 Coming Up</Text>
            </View>
            {nextAchievements.map((ach) => {
              const progress = ((ach.progress ?? 0) / (ach.total || 1)) * 100;
              return (
                <View key={ach.id} style={styles.nextAchCard}>
                  <View style={styles.nextAchLeft}>
                    <View style={styles.nextAchIconWrap}>
                      <Text style={styles.nextAchIcon}>{ach.icon}</Text>
                    </View>
                    <View style={styles.nextAchInfo}>
                      <Text style={styles.nextAchTitle}>{ach.title}</Text>
                      <Text style={styles.nextAchDesc}>{ach.description}</Text>
                      <View style={styles.nextAchBarTrack}>
                        <View
                          style={[
                            styles.nextAchBarFill,
                            { width: `${Math.min(progress, 100)}%` as any },
                          ]}
                        />
                      </View>
                    </View>
                  </View>
                  <View style={styles.nextAchRight}>
                    <Text style={styles.nextAchProgress}>
                      {ach.progress ?? 0}/{ach.total ?? 1}
                    </Text>
                    <View style={styles.nextAchXpPill}>
                      <Text style={styles.nextAchXpText}>+{ach.points}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {/* ── Leaderboard ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🌍 Global Leaderboard</Text>
        </View>

        {/* Podium top 3 */}
        <View style={styles.podium}>
          {/* 2nd place */}
          <View style={[styles.podiumPlace, styles.podiumSecond]}>
            <Text style={styles.podiumMedal}>🥈</Text>
            <Text style={styles.podiumName} numberOfLines={1}>{leaderboard[1].username}</Text>
            <View style={[styles.podiumBar, { height: 60, backgroundColor: '#C0C0C0' }]}>
              <Text style={styles.podiumRank}>2nd</Text>
            </View>
          </View>
          {/* 1st place */}
          <View style={[styles.podiumPlace, styles.podiumFirst]}>
            <Text style={styles.podiumCrown}>👑</Text>
            <Text style={styles.podiumMedal}>🥇</Text>
            <Text style={styles.podiumName} numberOfLines={1}>{leaderboard[0].username}</Text>
            <View style={[styles.podiumBar, { height: 88, backgroundColor: '#FFD700' }]}>
              <Text style={styles.podiumRank}>1st</Text>
            </View>
          </View>
          {/* 3rd place */}
          <View style={[styles.podiumPlace, styles.podiumThird]}>
            <Text style={styles.podiumMedal}>🥉</Text>
            <Text style={styles.podiumName} numberOfLines={1}>{leaderboard[2].username}</Text>
            <View style={[styles.podiumBar, { height: 44, backgroundColor: '#CD7F32' }]}>
              <Text style={styles.podiumRank}>3rd</Text>
            </View>
          </View>
        </View>

        {/* Full leaderboard list */}
        <View style={styles.leaderboardList}>
          {leaderboard.map((entry, index) => (
            <View
              key={entry.id}
              style={[
                styles.leaderRow,
                (entry as any).isYou && styles.leaderRowHighlight,
              ]}
            >
              <View style={styles.leaderRankWrap}>
                <Text style={styles.leaderRankText}>
                  {(entry as any).medal ? (entry as any).medal : `#${index + 1}`}
                </Text>
              </View>
              <View style={styles.leaderInfo}>
                <Text style={styles.leaderName}>
                  {entry.username}
                  {(entry as any).isYou && ' 📍'}
                </Text>
                <Text style={styles.leaderSub}>
                  Lv.{entry.level} • {entry.xp.toLocaleString()} XP
                </Text>
              </View>
              <View style={styles.leaderStreakBadge}>
                <Text style={styles.leaderStreakText}>🔥 {entry.streak}d</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      <BottomNavigation activeRoute="/achievements" />
    </View>
  );
};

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
    color: DUO_GOLD,
    letterSpacing: 1.5,
    marginBottom: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '900', color: TEXT_LIGHT },
  trophyCountBadge: {
    backgroundColor: 'rgba(255,217,0,0.12)',
    borderWidth: 1,
    borderColor: DUO_GOLD,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  trophyCountText: { fontSize: 13, fontWeight: '900', color: DUO_GOLD },

  scroll: { flex: 1 },

  // ── Trophy Stats Row ──
  trophyStatsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 8,
  },
  trophyStat: {
    flex: 1,
    backgroundColor: BG_CARD,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  trophyStatEmoji: { fontSize: 18, marginBottom: 4 },
  trophyStatValue: { fontSize: 14, fontWeight: '900', marginBottom: 2 },
  trophyStatLabel: { fontSize: 9, fontWeight: '800', color: TEXT_MUTED, textAlign: 'center' },

  // ── Section header ──
  sectionHeader: {
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: TEXT_LIGHT,
  },
  countBadge: {
    backgroundColor: DUO_GOLD,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  countBadgeText: { fontSize: 11, fontWeight: '900', color: '#2A1A00' },

  // ── Empty state ──
  emptyCard: {
    marginHorizontal: 16,
    backgroundColor: BG_CARD,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  emptyEmoji: { fontSize: 44, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '900', color: TEXT_LIGHT, marginBottom: 6 },
  emptyDesc: {
    fontSize: 13,
    color: TEXT_MUTED,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '600',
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
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: DUO_GOLD,
    shadowColor: DUO_GOLD,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  achIconRing: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: 'rgba(255,217,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: DUO_GOLD,
  },
  achIcon: { fontSize: 28 },
  achName: {
    fontSize: 13,
    fontWeight: '900',
    color: TEXT_LIGHT,
    textAlign: 'center',
    marginBottom: 4,
    lineHeight: 18,
  },
  achDesc: {
    fontSize: 11,
    color: TEXT_MUTED,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 16,
    fontWeight: '600',
  },
  achXpBadge: {
    backgroundColor: 'rgba(255,217,0,0.15)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  achXpText: { fontSize: 11, fontWeight: '900', color: DUO_GOLD },

  // ── Next achievements ──
  nextAchCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: BG_CARD,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  nextAchLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  nextAchIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextAchIcon: { fontSize: 24 },
  nextAchInfo: { flex: 1 },
  nextAchTitle: { fontSize: 14, fontWeight: '800', color: TEXT_LIGHT, marginBottom: 2 },
  nextAchDesc: { fontSize: 11, color: TEXT_MUTED, fontWeight: '600', marginBottom: 6, lineHeight: 16 },
  nextAchBarTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  nextAchBarFill: {
    height: '100%',
    backgroundColor: DUO_BLUE,
    borderRadius: 3,
  },
  nextAchRight: { alignItems: 'center', marginLeft: 12 },
  nextAchProgress: { fontSize: 12, fontWeight: '800', color: DUO_BLUE, marginBottom: 4 },
  nextAchXpPill: {
    backgroundColor: 'rgba(255,217,0,0.12)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: DUO_GOLD,
  },
  nextAchXpText: { fontSize: 10, fontWeight: '900', color: DUO_GOLD },

  // ── Podium ──
  podium: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginHorizontal: 16,
    gap: 6,
    marginBottom: 16,
    paddingTop: 8,
  },
  podiumPlace: {
    flex: 1,
    alignItems: 'center',
  },
  podiumFirst: {},
  podiumSecond: {},
  podiumThird: {},
  podiumCrown: { fontSize: 22, marginBottom: 2 },
  podiumMedal: { fontSize: 20, marginBottom: 4 },
  podiumName: {
    fontSize: 11,
    fontWeight: '900',
    color: TEXT_LIGHT,
    marginBottom: 6,
    textAlign: 'center',
  },
  podiumBar: {
    width: '100%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  podiumRank: { fontSize: 12, fontWeight: '900', color: '#fff' },

  // ── Leaderboard list ──
  leaderboardList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BG_CARD,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
    gap: 12,
  },
  leaderRowHighlight: {
    borderColor: DUO_GREEN,
    backgroundColor: 'rgba(88,204,2,0.08)',
  },
  leaderRankWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaderRankText: { fontSize: 16, fontWeight: '900' },
  leaderInfo: { flex: 1 },
  leaderName: { fontSize: 14, fontWeight: '800', color: TEXT_LIGHT, marginBottom: 2 },
  leaderSub: { fontSize: 11, color: TEXT_MUTED, fontWeight: '600' },
  leaderStreakBadge: {
    backgroundColor: 'rgba(255,150,0,0.12)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,150,0,0.3)',
  },
  leaderStreakText: { fontSize: 12, fontWeight: '900', color: DUO_ORANGE },
});

export default AchievementsScreen;
