import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import SharedLayout from '@/components/SharedLayout';
import { Colors, Spacing, Radius, Bevel, Layout } from '@/constants/designTokens';
import useGameStore from '@/store/gameStore';

// Mascots
const RUBIK_OWL_ASSET = require('../../assets/images/rubik_mascot_owl.png');
const CHEST_ASSET = require('../../assets/images/duo_chest.png');

function MaterialIcon({
  name,
  size = 20,
  color,
  filled = false,
}: {
  name: string;
  size?: number;
  color?: string;
  filled?: boolean;
}) {
  if (Platform.OS === 'web') {
    return (
      <span
        className={`material-symbols-outlined${filled ? ' filled' : ''}`}
        style={{
          fontSize: size,
          color: color || Colors.duo.textMuted,
          userSelect: 'none' as any,
        }}
      >
        {name}
      </span>
    );
  }
  return null;
}

export default function HomeScreen() {
  const { user, lessonProgress } = useGameStore();

  // Seed demo user if not present
  useEffect(() => {
    if (!user) {
      useGameStore.setState({
        user: {
          id: 'user-1',
          username: 'Sarah',
          email: 'sarah@cubilingo.com',
          level: 18,
          totalXP: 24850,
          streak: 14,
          lastActiveDate: new Date().toISOString(),
          createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        },
        userStats: {
          userId: 'user-1',
          lessonsCompleted: 42,
          totalPracticeTime: 13500,
          bestTime: 8720,
          currentStreak: 14,
          longestStreak: 21,
          achievements: [],
        },
      });
    }
  }, [user]);

  const completedCount = lessonProgress.filter((p: { completed: boolean }) => p.completed).length;

  return (
    <SharedLayout>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── 1. DUOLINGO MASCOT HERO BANNER ── */}
        <View style={styles.welcomeBanner}>
          <View style={styles.welcomeContent}>
            {/* Badges Row */}
            <View style={styles.badgesRow}>
              <View style={[styles.badge, styles.badgeBlue]}>
                <Text style={{ fontSize: 13 }}>🎖️</Text>
                <Text style={styles.badgeTextBlue}>Level {user?.level ?? 18} Speedcuber</Text>
              </View>
              <View style={[styles.badge, styles.badgeGold]}>
                <Text style={{ fontSize: 13 }}>⚡</Text>
                <Text style={styles.badgeTextGold}>{(user?.totalXP ?? 24850).toLocaleString()} KN</Text>
              </View>
              <View style={[styles.badge, styles.badgeGreen]}>
                <View style={styles.connectedDot} />
                <Text style={styles.badgeTextGreen}>Smart Cube Đã Kết Nối</Text>
              </View>
            </View>

            {/* Welcome Heading */}
            <Text style={styles.welcomeTitle}>
              Chào mừng trở lại, {user?.username ?? 'Sarah'}! 👋
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Bạn đang giữ chuỗi <Text style={styles.streakHighlight}>{user?.streak ?? 14} ngày liên tục</Text>. Hãy giữ vững phong độ và hoàn thành bài học hôm nay nhé!
            </Text>

            {/* Level Progress Bar */}
            <View style={styles.levelProgress}>
              <View style={styles.levelProgressHeader}>
                <Text style={styles.levelProgressLabel}>CẤP ĐỘ {user?.level ?? 18} TIẾN TRÌNH</Text>
                <Text style={styles.levelProgressValue}>1.850 / 2.500 KN lên Cấp 19</Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: '74%' as any }]}>
                  <View style={styles.progressBarHighlight} />
                </View>
              </View>
            </View>
          </View>

          {/* Mascot & Speech Bubble */}
          <View style={styles.mascotArea}>
            <View style={styles.speechBubble}>
              <Text style={styles.speechText}>Sẵn sàng giải khối tiếp theo? Hãy phá kỷ lục Sub-15s nhé!</Text>
              <View style={styles.speechCaret} />
            </View>
            <Image
              source={RUBIK_OWL_ASSET}
              style={styles.mascotImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* ── MAIN DASHBOARD GRID ── */}
        <View style={styles.dashboardGrid}>
          {/* LEFT COLUMN (2/3) */}
          <View style={styles.leftColumn}>
            {/* ── 2. CONTINUE LEARNING 3D CARD ── */}
            <View style={styles.continueCard}>
              <View style={styles.continueAccent} />

              <View style={styles.continueHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.courseLabel}>
                    <Text style={{ fontSize: 13 }}>📖</Text>
                    <Text style={styles.courseLabelText}>Lộ Trình: CFOP Master 3x3</Text>
                  </View>
                  <Text style={styles.unitTitle}>Phần 1, Cửa 2: Hoa Cúc & Dấu Cộng Trắng</Text>
                  <Text style={styles.stepDesc}>
                    Bài 3: Xoay Mặt Trái (
                    <Text style={styles.moveNotation}>L</Text> &{' '}
                    <Text style={styles.moveNotation}>L'</Text>)
                  </Text>
                </View>
                <View style={styles.lessonPill}>
                  <Text style={{ fontSize: 14 }}>⭐</Text>
                  <Text style={styles.lessonPillText}>Bài 3 / 5</Text>
                </View>
              </View>

              {/* Step Preview */}
              <View style={styles.stepPreview}>
                <View style={styles.stepPreviewHeader}>
                  <Text style={styles.stepPreviewLabel}>Tiến độ Cửa 2</Text>
                  <Text style={styles.stepPreviewValue}>3 / 5 Bài Đã Hoàn Thành</Text>
                </View>

                {/* Segmented Progress */}
                <View style={styles.segmentedProgress}>
                  {[true, true, true, false, false].map((done, i) => (
                    <View
                      key={i}
                      style={[
                        styles.progressSegment,
                        done ? styles.progressSegmentDone : styles.progressSegmentPending,
                      ]}
                    >
                      {done && <View style={styles.segmentHighlight} />}
                      {!done && i === 3 && <View style={styles.segmentPulse} />}
                    </View>
                  ))}
                </View>

                {/* Algorithm Keycaps */}
                <View style={styles.keycapsRow}>
                  <Text style={styles.keycapsLabel}>Các bước xoay trọng tâm:</Text>
                  <View style={styles.keycapsContainer}>
                    {['L', 'U', "L'", "U'"].map((move) => (
                      <View key={move} style={styles.keycap}>
                        <Text style={styles.keycapText}>{move}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              {/* 3D CTA Buttons */}
              <View style={styles.continueCTA}>
                <TouchableOpacity
                  style={styles.tactileBtn}
                  onPress={() => router.push('/learn')}
                  activeOpacity={0.85}
                >
                  <Text style={styles.tactileBtnText}>TIẾP TỤC BÀI HỌC</Text>
                  <View style={styles.xpBonusPill}>
                    <Text style={styles.xpBonusText}>+15 KN</Text>
                  </View>
                  <Text style={{ fontSize: 18, color: '#FFFFFF' }}>➔</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.mapLink}
                  onPress={() => router.push('/learn')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.mapLinkText}>Mở Bản Đồ Khóa Học</Text>
                  <Text style={{ fontSize: 14 }}>🗺️</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* ── 3. DAILY GOAL + QUICK TIMER ROW ── */}
            <View style={styles.twoColRow}>
              {/* Daily Goal Card */}
              <View style={styles.halfCard}>
                <View style={styles.cardTitleRow}>
                  <View style={styles.cardIconWrap}>
                    <View style={[styles.cardIcon, { backgroundColor: 'rgba(255, 200, 0, 0.15)' }]}>
                      <Text style={{ fontSize: 20 }}>🎯</Text>
                    </View>
                    <View>
                      <Text style={styles.cardTitle}>Mục Tiêu Ngày</Text>
                      <Text style={styles.cardSubtitle}>Làm mới trong 5h 12m</Text>
                    </View>
                  </View>
                  <View style={styles.xpPill}>
                    <Text style={styles.xpPillText}>35 / 50 KN</Text>
                  </View>
                </View>

                {/* Progress + Checklist */}
                <View style={styles.goalContent}>
                  <View style={styles.circularProgress}>
                    <Text style={styles.circularValue}>70%</Text>
                  </View>
                  <View style={styles.questList}>
                    {[
                      { text: 'Giải 3 bước Hoa cúc (2/3)', done: true },
                      { text: 'Luyện tập 15 phút (10/15m)', done: false },
                      { text: 'Đạt 1 phiên bấm giờ Timer ✓', done: true },
                    ].map((q, i) => (
                      <View key={i} style={styles.questItem}>
                        <Text style={{ fontSize: 15 }}>{q.done ? '✅' : '⏳'}</Text>
                        <Text style={styles.questText} numberOfLines={1}>{q.text}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Chest Banner */}
                <View style={styles.chestBanner}>
                  <View style={styles.chestLeft}>
                    <Image source={CHEST_ASSET} style={{ width: 24, height: 24 }} resizeMode="contain" />
                    <Text style={styles.chestText}>Rương mở khóa khi đạt <Text style={{ fontWeight: '900', color: Colors.duo.gold }}>15 KN nữa</Text></Text>
                  </View>
                  <Text style={{ fontSize: 14 }}>🔒</Text>
                </View>
              </View>

              {/* Quick Timer Card */}
              <View style={styles.halfCard}>
                <View style={styles.cardTitleRow}>
                  <View style={styles.cardIconWrap}>
                    <View style={[styles.cardIcon, { backgroundColor: 'rgba(28, 176, 246, 0.15)' }]}>
                      <Text style={{ fontSize: 20 }}>⏱️</Text>
                    </View>
                    <View>
                      <Text style={styles.cardTitle}>Đồng Hồ Bấm Giờ</Text>
                      <Text style={styles.cardSubtitle}>Scramble WCA Chính Thức</Text>
                    </View>
                  </View>
                </View>

                {/* Timer Display */}
                <View style={styles.timerDisplay}>
                  <Text style={styles.timerValue}>0:00.00</Text>
                  <Text style={styles.timerHint}>Nhấn Space hoặc Chạm để Bấm giờ</Text>
                </View>

                {/* Last Session Stats */}
                <View style={styles.timerStats}>
                  {[
                    { label: 'PB', value: '8.72s' },
                    { label: 'Ao5', value: '11.34s' },
                    { label: 'Ao12', value: '12.87s' },
                  ].map((stat) => (
                    <View key={stat.label} style={styles.timerStatItem}>
                      <Text style={styles.timerStatValue}>{stat.value}</Text>
                      <Text style={styles.timerStatLabel}>{stat.label}</Text>
                    </View>
                  ))}
                </View>

                <TouchableOpacity
                  style={[styles.tactileBtn, styles.tactileBtnBlue]}
                  onPress={() => router.push('/timer')}
                  activeOpacity={0.85}
                >
                  <Text style={styles.tactileBtnText}>MỞ PHÒNG BẤM GIỜ</Text>
                  <Text style={{ fontSize: 18, color: '#FFFFFF' }}>➔</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* ── 4. RECOMMENDED ALGORITHMS ── */}
            <View style={styles.sectionHeaderRow}>
              <Text style={{ fontSize: 18 }}>💡</Text>
              <Text style={styles.sectionTitle}>Thuật Toán Gợi Ý Ôn Tập</Text>
            </View>
            <View style={styles.recommendedRow}>
              {[
                { title: 'Sexy Move (R U R\' U\')', unit: 'F2L Cơ Bản', xp: 20, tag: 'F2L' },
                { title: 'Sune OLL (R U R\' U R U2 R\')', unit: 'OLL 27', xp: 25, tag: 'OLL' },
                { title: 'T-Perm PLL', unit: 'PLL Chuẩn', xp: 30, tag: 'PLL' },
              ].map((item, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.recommendedCard}
                  onPress={() => router.push('/practice')}
                  activeOpacity={0.8}
                >
                  <View style={styles.recommendedTop}>
                    <View style={styles.recTagBadge}>
                      <Text style={styles.recTagBadgeText}>{item.tag}</Text>
                    </View>
                    <View style={styles.recommendedXp}>
                      <Text style={{ fontSize: 12 }}>⚡</Text>
                      <Text style={styles.recommendedXpText}>+{item.xp} KN</Text>
                    </View>
                  </View>
                  <Text style={styles.recommendedTitle}>{item.title}</Text>
                  <Text style={styles.recommendedSub}>{item.unit}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* RIGHT COLUMN (1/3) */}
          <View style={styles.rightColumn}>
            {/* Streak Widget */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeader}>
                <Text style={{ fontSize: 20 }}>🔥</Text>
                <Text style={styles.widgetTitle}>{user?.streak ?? 14} Ngày Chuỗi Kỷ Lục!</Text>
              </View>
              <View style={styles.streakDays}>
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day, i) => {
                  const active = i < 5;
                  return (
                    <View key={i} style={styles.streakDayWrap}>
                      <View style={[styles.streakDayCircle, active && styles.streakDayActive]}>
                        <Text style={[styles.streakDayIcon, active && styles.streakDayIconActive]}>
                          {active ? '✓' : day}
                        </Text>
                      </View>
                      <Text style={[styles.streakDayLabel, active && styles.streakDayLabelActive]}>
                        {day}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Diamond League Snippet */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeader}>
                <Text style={{ fontSize: 20 }}>💎</Text>
                <Text style={styles.widgetTitle}>Giải Đấu Kim Cương</Text>
              </View>
              {[
                { name: 'CubeMaster99', xp: '31.2k', rank: 1, medal: '🥇' },
                { name: 'Sarah (Bạn)', xp: '24.8k', rank: 2, medal: '🥈', isYou: true },
                { name: 'SpeedSolverX', xp: '22.1k', rank: 3, medal: '🥉' },
              ].map((p) => (
                <View key={p.rank} style={[styles.leaderRow, p.isYou && styles.leaderRowYou]}>
                  <Text style={styles.leaderMedal}>{p.medal}</Text>
                  <Text style={[styles.leaderName, p.isYou && styles.leaderNameYou]} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <Text style={styles.leaderXp}>{p.xp} KN</Text>
                </View>
              ))}
              <TouchableOpacity
                style={styles.widgetLinkBtn}
                onPress={() => router.push('/leaderboard')}
                activeOpacity={0.8}
              >
                <Text style={styles.widgetLinkText}>Xem Toàn Bộ Bảng Điểm</Text>
                <Text style={{ fontSize: 13, color: Colors.duo.blue }}>➔</Text>
              </TouchableOpacity>
            </View>

            {/* Recent Activity */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeader}>
                <Text style={{ fontSize: 20 }}>📜</Text>
                <Text style={styles.widgetTitle}>Hoạt Động Gần Đây</Text>
              </View>
              {[
                { text: 'Hoàn thành Bài 2: Dấu cộng trắng', time: '2 giờ trước', icon: '✅', color: Colors.duo.green },
                { text: 'Kỷ lục PB mới: 8.72 giây', time: '5 giờ trước', icon: '⚡', color: Colors.duo.gold },
                { text: 'Đạt danh hiệu "Chuỗi 14 ngày"', time: '1 ngày trước', icon: '🏆', color: Colors.duo.blue },
              ].map((item, i) => (
                <View key={i} style={styles.activityItem}>
                  <Text style={{ fontSize: 16 }}>{item.icon}</Text>
                  <View style={styles.activityText}>
                    <Text style={styles.activityDesc} numberOfLines={1}>{item.text}</Text>
                    <Text style={styles.activityTime}>{item.time}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SharedLayout>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.duo.bg,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    maxWidth: 1240,
    ...(Platform.OS === 'web' ? { marginHorizontal: 'auto' as any, width: '100%' as any } : {}),
  },

  // ── Mascot Hero Welcome ──
  welcomeBanner: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  welcomeContent: {
    flex: 1,
    gap: 8,
    zIndex: 10,
    maxWidth: 620,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1.5,
  },
  badgeBlue: {
    backgroundColor: 'rgba(28, 176, 246, 0.15)',
    borderColor: 'rgba(28, 176, 246, 0.4)',
  },
  badgeTextBlue: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.blue,
  },
  badgeGold: {
    backgroundColor: 'rgba(255, 200, 0, 0.15)',
    borderColor: 'rgba(255, 200, 0, 0.4)',
  },
  badgeTextGold: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.gold,
  },
  badgeGreen: {
    backgroundColor: 'rgba(88, 204, 2, 0.15)',
    borderColor: 'rgba(88, 204, 2, 0.4)',
  },
  badgeTextGreen: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.green,
  },
  connectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.duo.green,
  },
  welcomeTitle: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 26,
    fontWeight: '900',
    color: Colors.duo.text,
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontFamily: 'Nunito Sans',
    fontSize: 15,
    color: Colors.duo.textMuted,
    lineHeight: 22,
    maxWidth: 520,
  },
  streakHighlight: {
    fontWeight: '900',
    color: Colors.duo.orange,
  },

  // Level Progress
  levelProgress: {
    marginTop: 6,
    maxWidth: 420,
    gap: 6,
  },
  levelProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelProgressLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.textMuted,
    letterSpacing: 0.8,
  },
  levelProgressValue: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  progressBarTrack: {
    height: 14,
    backgroundColor: '#25343E',
    borderRadius: 7,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.duo.green,
    borderRadius: 7,
    position: 'relative',
  },
  progressBarHighlight: {
    position: 'absolute',
    top: 2,
    left: 4,
    right: 4,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 2,
  },

  // Mascot
  mascotArea: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    ...(Platform.OS === 'web' ? { display: 'flex' as any } : { display: 'none' }),
  },
  speechBubble: {
    backgroundColor: '#1E2D38',
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    maxWidth: 190,
    marginBottom: 8,
    position: 'relative',
  },
  speechText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.text,
    lineHeight: 16,
    textAlign: 'center',
  },
  speechCaret: {
    position: 'absolute',
    bottom: -6,
    left: '50%',
    marginLeft: -6,
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#1E2D38',
  },
  mascotImage: {
    width: 100,
    height: 100,
  },

  // ── Grid ──
  dashboardGrid: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'flex-start',
  },
  leftColumn: {
    flex: 2,
    gap: 20,
  },
  rightColumn: {
    flex: 1,
    gap: 20,
    ...(Platform.OS === 'web'
      ? {
          position: 'sticky' as any,
          top: Layout.headerHeight + 20,
        }
      : {}),
  },

  // ── Continue Card ──
  continueCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 22,
    position: 'relative',
    overflow: 'hidden',
    gap: 16,
  },
  continueAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: Colors.duo.green,
  },
  continueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingTop: 4,
  },
  courseLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  courseLabelText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.green,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  unitTitle: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 22,
    fontWeight: '900',
    color: Colors.duo.text,
    marginBottom: 4,
  },
  stepDesc: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    color: Colors.duo.textMuted,
  },
  moveNotation: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontWeight: '800',
    backgroundColor: '#25343E',
    color: Colors.duo.gold,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  lessonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(88, 204, 2, 0.15)',
    borderWidth: 1.5,
    borderColor: Colors.duo.green,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  lessonPillText: {
    fontSize: 12,
    fontWeight: '900',
    color: Colors.duo.green,
  },

  // Step Preview
  stepPreview: {
    backgroundColor: '#141F25',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    padding: 16,
    gap: 10,
  },
  stepPreviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepPreviewLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  stepPreviewValue: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.green,
  },
  segmentedProgress: {
    flexDirection: 'row',
    gap: 8,
    height: 12,
  },
  progressSegment: {
    flex: 1,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressSegmentDone: {
    backgroundColor: Colors.duo.green,
  },
  progressSegmentPending: {
    backgroundColor: '#25343E',
  },
  segmentHighlight: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  segmentPulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.duo.green,
    alignSelf: 'center',
    marginTop: 3,
  },

  // Keycaps
  keycapsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    paddingTop: 4,
  },
  keycapsLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.textMuted,
    textTransform: 'uppercase',
  },
  keycapsContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  keycap: {
    backgroundColor: '#1E2D38',
    borderWidth: 1.5,
    borderColor: '#374B59',
    borderBottomWidth: 3,
    borderBottomColor: '#10191E',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  keycapText: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 13,
    fontWeight: '900',
    color: Colors.duo.gold,
  },

  // CTA
  continueCTA: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  tactileBtn: {
    backgroundColor: Colors.duo.green,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.greenDark,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  tactileBtnBlue: {
    backgroundColor: Colors.duo.blue,
    borderBottomColor: Colors.duo.blueDark,
    width: '100%',
    justifyContent: 'center',
  },
  tactileBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  xpBonusPill: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  xpBonusText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  mapLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  mapLinkText: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.duo.blue,
  },

  // ── Two Col Row ──
  twoColRow: {
    flexDirection: 'row',
    gap: 16,
  },
  halfCard: {
    flex: 1,
    backgroundColor: Colors.duo.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 18,
    gap: 14,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardIconWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  cardSubtitle: {
    fontSize: 11,
    color: Colors.duo.textMuted,
  },
  xpPill: {
    backgroundColor: 'rgba(255, 200, 0, 0.15)',
    borderWidth: 1,
    borderColor: Colors.duo.gold,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  xpPillText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.gold,
  },

  // Goal Content
  goalContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  circularProgress: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 5,
    borderColor: Colors.duo.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 200, 0, 0.08)',
  },
  circularValue: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.duo.gold,
  },
  questList: {
    flex: 1,
    gap: 6,
  },
  questItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  questText: {
    fontSize: 12,
    color: Colors.duo.text,
    fontWeight: '700',
  },
  chestBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 200, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 200, 0, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chestLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chestText: {
    fontSize: 11,
    color: Colors.duo.textMuted,
  },

  // Timer Display
  timerDisplay: {
    backgroundColor: '#10191E',
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  timerValue: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 32,
    fontWeight: '900',
    color: Colors.duo.green,
    letterSpacing: 1,
  },
  timerHint: {
    fontSize: 11,
    color: Colors.duo.textMuted,
    marginTop: 4,
  },
  timerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 4,
  },
  timerStatItem: {
    alignItems: 'center',
  },
  timerStatValue: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  timerStatLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.duo.textMuted,
    marginTop: 2,
  },

  // ── Recommended Section ──
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  recommendedRow: {
    flexDirection: 'row',
    gap: 12,
  },
  recommendedCard: {
    flex: 1,
    backgroundColor: Colors.duo.card,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 14,
    gap: 6,
  },
  recommendedTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recTagBadge: {
    backgroundColor: 'rgba(28, 176, 246, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  recTagBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.duo.blue,
  },
  recommendedXp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  recommendedXpText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.gold,
  },
  recommendedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.duo.text,
    lineHeight: 18,
  },
  recommendedSub: {
    fontSize: 11,
    color: Colors.duo.textMuted,
  },

  // ── Right Column Widgets ──
  widgetCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 18,
    gap: 12,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  widgetTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  streakDays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  streakDayWrap: {
    alignItems: 'center',
    gap: 6,
  },
  streakDayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#25343E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakDayActive: {
    backgroundColor: Colors.duo.orange,
  },
  streakDayIcon: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },
  streakDayIconActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  streakDayLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },
  streakDayLabelActive: {
    color: Colors.duo.orange,
  },

  // Leaderboard
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 8,
  },
  leaderRowYou: {
    backgroundColor: 'rgba(88, 204, 2, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(88, 204, 2, 0.35)',
  },
  leaderMedal: {
    fontSize: 16,
  },
  leaderName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.duo.text,
  },
  leaderNameYou: {
    color: Colors.duo.green,
    fontWeight: '900',
  },
  leaderXp: {
    fontSize: 12,
    fontWeight: '900',
    color: Colors.duo.gold,
  },
  widgetLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.duo.border,
  },
  widgetLinkText: {
    fontSize: 12,
    fontWeight: '900',
    color: Colors.duo.blue,
  },

  // Activity
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  activityText: {
    flex: 1,
  },
  activityDesc: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.duo.text,
  },
  activityTime: {
    fontSize: 10,
    color: Colors.duo.textMuted,
    marginTop: 2,
  },
});
