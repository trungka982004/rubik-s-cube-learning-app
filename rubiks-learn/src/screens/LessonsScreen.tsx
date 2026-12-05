import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Image,
  Modal,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LESSONS } from '@/data/lessons';
import useGameStore from '@/store/gameStore';
import BottomNavigation from '@/components/BottomNavigation';

// ─── Design tokens (Authentic Duolingo Dark Theme) ─────────────────────
const DUO_BG = '#131F24';
const DUO_SIDEBAR_BG = '#131F24';
const DUO_BORDER = '#202F36';
const DUO_CARD_BG = '#131F24';
const DUO_CARD_BORDER = '#202F36';
const DUO_PURPLE = '#A855F7';
const DUO_PURPLE_DARK = '#7E22CE';
const DUO_PURPLE_LIGHT = '#C084FC';
const DUO_PURPLE_BG = '#A855F7';
const DUO_GREEN = '#58CC02';
const DUO_GREEN_DARK = '#46A302';
const DUO_BLUE = '#1CB0F6';
const DUO_BLUE_DARK = '#1899D6';
const DUO_GOLD = '#FFC800';
const DUO_GOLD_DARK = '#D9A700';
const DUO_ORANGE = '#FF9600';
const DUO_RED = '#FF4B4B';
const DUO_TEXT = '#FFFFFF';
const DUO_TEXT_MUTED = '#8B9EA8';
const DUO_LOCKED_NODE = '#2B3942';
const DUO_LOCKED_BORDER = '#1E282F';

// Assets
const RUBIK_OWL_ASSET = require('../../assets/images/rubik_mascot_owl.png');
const RUBIK_CUBER_ASSET = require('../../assets/images/rubik_cuber_standing.png');
const CHEST_ASSET = require('../../assets/images/duo_chest.png');
const SUPER_ASSET = require('../../assets/images/duo_super.png');

interface NavItemDef {
  id: string;
  label: string;
  icon: string;
  route?: string;
}

const NAV_ITEMS: NavItemDef[] = [
  { id: 'learn', label: 'HỌC RUBIK', icon: '🏠', route: '/lessons' },
  { id: 'notation', label: 'KÝ HIỆU XOAY', icon: '文', route: '/explore' },
  { id: 'practice', label: 'LUYỆN TẬP TIMER', icon: '🎯', route: '/practice' },
  { id: 'leaderboard', label: 'BẢNG XẾP HẠNG', icon: '🛡️', route: '/achievements' },
  { id: 'quests', label: 'NHIỆM VỤ CUBER', icon: '📜' },
  { id: 'shop', label: 'CỬA HÀNG SKIN', icon: '🛒' },
  { id: 'profile', label: 'HỒ SƠ & KỶ LỤC', icon: '👤', route: '/profile' },
  { id: 'more', label: 'XEM THÊM', icon: '⋯' },
];

// Harmonic 10-step Sinusoidal Winding Path
interface PathStep {
  id: string;
  lessonId?: string;
  order: number;
  title: string;
  shortLabel: string;
  subtitle: string;
  icon: string;
  offset: number; // Harmonic wave: 0 → +48 → +78 → +48 → 0 → -48 → -78 → -48 → 0 → 0
  showChest?: boolean;
  isTrophy?: boolean;
  xpReward: number;
}

const RUBIK_PATH_STEPS: PathStep[] = [
  {
    id: 'step-1',
    lessonId: 'lesson-1',
    order: 1,
    title: 'Bài 1: Ký hiệu 6 mặt & Chiều quay',
    shortLabel: '1. Ký hiệu 6 mặt',
    subtitle: 'Nắm vững quy ước U, D, L, R, F, B và chiều quay kim đồng hồ.',
    icon: '✓',
    offset: 0,
    xpReward: 50,
  },
  {
    id: 'step-2',
    lessonId: 'lesson-2',
    order: 2,
    title: 'Bài 2: Dấu hoa cúc & Chữ thập trắng',
    shortLabel: '2. Chữ thập trắng',
    subtitle: 'Đưa 4 viên cạnh trắng về tâm vàng trước khi tạo dấu cộng trắng hoàn hảo.',
    icon: '✓',
    offset: 48,
    xpReward: 75,
  },
  {
    id: 'step-3',
    lessonId: 'lesson-3',
    order: 3,
    title: 'Bài 3: Hoàn thành 4 góc tầng 1',
    shortLabel: '3. Góc trắng tầng 1',
    subtitle: 'Áp dụng Sexy Move để chèn 4 góc trắng và hoàn thiện trọn vẹn tầng 1.',
    icon: '⭐',
    offset: 78, // Peak right: Rubik owl sits outside on right
    xpReward: 100,
  },
  {
    id: 'step-4',
    lessonId: 'lesson-4',
    order: 4,
    title: 'Bài 4: Chèn cạnh tầng 2 (F2L cơ bản)',
    shortLabel: '4. Giải tầng 2 (F2L)',
    subtitle: 'Thuật toán chèn cạnh sang trái và phải để hoàn thiện 2 tầng đầu tiên.',
    icon: '📖',
    offset: 48,
    xpReward: 125,
  },
  {
    id: 'step-chest',
    order: -1,
    title: 'Rương Kho Báu F2L (2 Tầng Đầu)',
    shortLabel: 'Rương F2L',
    subtitle: 'Tuyệt đỉnh! Bạn đã chinh phục xuất sắc 2 tầng đầu tiên của khối Rubik 3x3!',
    icon: '🎁',
    offset: 0,
    showChest: true,
    xpReward: 100,
  },
  {
    id: 'step-5',
    lessonId: 'lesson-5',
    order: 5,
    title: 'Bài 5: Tạo dấu cộng vàng tầng 3',
    shortLabel: '5. Dấu cộng vàng',
    subtitle: 'Công thức F R U R\' U\' F\' chuyển đổi từ dạng chấm, chữ L và vạch ngang.',
    icon: '📖',
    offset: -48,
    xpReward: 100,
  },
  {
    id: 'step-6',
    lessonId: 'lesson-6',
    order: 6,
    title: 'Bài 6: Định hướng góc vàng (Sune Move)',
    shortLabel: '6. Góc vàng (Sune)',
    subtitle: 'Công thức R U R\' U R U2 R\' phủ kín toàn bộ mặt vàng trên cùng.',
    icon: '🎧',
    offset: -78, // Peak left: Cuber mascot sits outside on left
    xpReward: 150,
  },
  {
    id: 'step-7',
    lessonId: 'lesson-7',
    order: 7,
    title: 'Bài 7: Hoán vị 4 góc tầng cuối (T-Perm)',
    shortLabel: '7. Hoán vị góc (PLL)',
    subtitle: 'Đưa 4 góc tầng 3 về đúng vị trí bằng công thức hoán vị chuẩn WCA.',
    icon: '📖',
    offset: -48,
    xpReward: 150,
  },
  {
    id: 'step-8',
    lessonId: 'lesson-8',
    order: 8,
    title: 'Bài 8: Hoán vị cạnh & Full Solve 3x3',
    shortLabel: '8. Hoàn thành 3x3',
    subtitle: 'Thuật toán U-Perm xoay 3 cạnh cuối cùng để hoàn thành toàn bộ khối Rubik!',
    icon: '🎧',
    offset: 0,
    xpReward: 200,
  },
  {
    id: 'step-trophy',
    order: 9,
    title: 'Cúp Vàng Vô Địch Rubik 3x3',
    shortLabel: 'Vô Địch 3x3',
    subtitle: 'Chúc mừng bạn đã chính thức làm chủ trọn vẹn phương pháp giải Rubik 3x3!',
    icon: '🏆',
    offset: 0,
    isTrophy: true,
    xpReward: 300,
  },
];

// ─── Path Line for 8-step Rubik Course ──────────────────────────────
function LessonsScreenPathLine({
  steps,
  getStepProgress,
}: {
  steps: PathStep[];
  getStepProgress: (step: PathStep) => { status: string; pct: number };
}) {
  const yCoords = [68, 204, 340, 476, 618, 760, 896, 1032, 1183];
  const cx = 150; // canvas width = 300

  const points = steps.map((s, i) => ({
    x: cx + (s.offset || 0),
    y: yCoords[i],
  }));

  const segments = points.slice(0, -1).map((p1, i) => {
    const p2 = points[i + 1];
    const dy = p2.y - p1.y;
    const c1 = { x: p1.x, y: p1.y + dy * 0.5 };
    const c2 = { x: p2.x, y: p2.y - dy * 0.5 };
    const d = `M ${p1.x} ${p1.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
    const isCompleted = getStepProgress(steps[i]).status === 'completed';
    return { p1, p2, c1, c2, d, isCompleted };
  });

  const fullTrackD = `M ${points[0].x} ${points[0].y} ` + segments.map(
    s => `C ${s.c1.x} ${s.c1.y}, ${s.c2.x} ${s.c2.y}, ${s.p2.x} ${s.p2.y}`
  ).join(' ');

  if (Platform.OS === 'web') {
    return (
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          marginLeft: -150,
          width: 300,
          height: 1266,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        <svg
          width={300}
          height={1266}
          viewBox="0 0 300 1266"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: 'visible', pointerEvents: 'none' as any }}
        >
          {/* Base Bevel */}
          <path
            d={fullTrackD}
            stroke="#CECECE"
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(0, 4)"
          />
          {/* Base Body */}
          <path
            d={fullTrackD}
            stroke="#E5E5E5"
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Completed Segments */}
          {segments.map((seg, idx) => {
            if (!seg.isCompleted) return null;
            return (
              <g key={`completed-seg-${idx}`}>
                <path
                  d={seg.d}
                  stroke="#46A302"
                  strokeWidth={18}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(0, 4)"
                />
                <path
                  d={seg.d}
                  stroke="#58CC02"
                  strokeWidth={14}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={seg.d}
                  stroke="rgba(255, 255, 255, 0.45)"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(0, -1)"
                />
              </g>
            );
          })}
        </svg>
      </View>
    );
  }

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        marginLeft: -150,
        width: 300,
        height: 1266,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      {segments.map((seg, idx) => {
        const dx = seg.p2.x - seg.p1.x;
        const dy = seg.p2.y - seg.p1.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI) - 90;
        const midX = (seg.p1.x + seg.p2.x) / 2;
        const midY = (seg.p1.y + seg.p2.y) / 2;

        return (
          <View
            key={`native-seg-${idx}`}
            style={{
              position: 'absolute',
              left: midX - 7,
              top: midY - length / 2,
              width: 14,
              height: length,
              borderRadius: 7,
              backgroundColor: seg.isCompleted ? '#58CC02' : '#E5E5E5',
              borderBottomWidth: 4,
              borderBottomColor: seg.isCompleted ? '#46A302' : '#CECECE',
              transform: [{ rotate: `${angle}deg` }],
            }}
          />
        );
      })}
    </View>
  );
}

export const LessonsScreen: React.FC = () => {
  const { width } = useWindowDimensions();
  // Responsive layout breakpoints
  const isDesktop = width >= 992;
  const isTablet = width >= 720 && width < 992;

  const { lessonProgress, setCurrentLesson, user } = useGameStore();

  const [activeNav, setActiveNav] = useState('learn');
  const [guidebookVisible, setGuidebookVisible] = useState(false);
  const [superModalVisible, setSuperModalVisible] = useState(false);
  const [chestOpened, setChestOpened] = useState(false);
  const [selectedStep, setSelectedStep] = useState<PathStep | null>(null);

  // Animations
  const mascotHoverAnim = useRef(new Animated.Value(0)).current;
  const startPulseAnim = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(mascotHoverAnim, { toValue: -6, duration: 1500, useNativeDriver: true }),
        Animated.timing(mascotHoverAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(startPulseAnim, { toValue: -6, duration: 600, useNativeDriver: true }),
        Animated.timing(startPulseAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Compute status and completion percentage for a given step
  const getStepProgress = (
    step: PathStep
  ): { status: 'completed' | 'current' | 'locked'; pct: number } => {
    if (step.showChest) {
      const completedCount = lessonProgress.filter((p) => p.completed).length;
      const isDone = completedCount >= 4;
      return { status: isDone ? 'completed' : 'locked', pct: isDone ? 100 : 0 };
    }
    if (step.isTrophy) {
      const completedCount = lessonProgress.filter((p) => p.completed).length;
      const isDone = completedCount >= 8;
      return { status: isDone ? 'completed' : 'locked', pct: isDone ? 100 : 0 };
    }

    if (!step.lessonId) return { status: 'locked', pct: 0 };

    const prog = lessonProgress.find((p) => p.lessonId === step.lessonId);
    if (prog?.completed) {
      return { status: 'completed', pct: 100 };
    }

    const completedLessons = lessonProgress.filter((p) => p.completed).length;
    if (step.order === completedLessons + 1) {
      const partialPct = typeof prog?.quizScore === 'number' ? Math.min(80, prog.quizScore) : 0;
      return { status: 'current', pct: partialPct };
    }

    return { status: 'locked', pct: 0 };
  };

  const completedCount = lessonProgress.filter((p) => p.completed).length;
  const totalLessons = LESSONS.length;
  const overallPercentage = Math.round((completedCount / totalLessons) * 100);

  const handleStepClick = (step: PathStep) => {
    if (step.showChest) {
      setChestOpened(true);
      alert('🎁 Bạn đã mở Rương Báu F2L! Nhận +100 XP & mở khóa công thức OLL vàng!');
      return;
    }
    if (step.isTrophy) {
      router.push('/achievements');
      return;
    }
    setSelectedStep(step);
  };

  const handleStartLesson = () => {
    if (!selectedStep?.lessonId) return;
    const lesson = LESSONS.find((l) => l.id === selectedStep.lessonId) || LESSONS[0];
    setSelectedStep(null);
    setCurrentLesson(lesson.id);
    router.push(`/lesson/${lesson.id}`);
  };

  const handleNavPress = (item: NavItemDef) => {
    setActiveNav(item.id);
    if (item.route) {
      router.push(item.route as any);
    } else if (item.id === 'quests') {
      alert('📜 Nhiệm vụ Cuber: Giải 3 bài học hôm nay để nhận 50 Đá Quý!');
    } else if (item.id === 'shop') {
      setSuperModalVisible(true);
    }
  };

  return (
    <View style={styles.container}>
      {/* Centered responsive container (maxWidth: 1200 keeps layout snug and balanced on 2560px) */}
      <View style={styles.layoutRow}>
        {/* ══════════════════════════════════════════════════════════════════════
            LEFT SIDEBAR (Duolingo Style Rubik Navigation)
        ══════════════════════════════════════════════════════════════════════ */}
        {(isDesktop || isTablet) && (
          <View style={[styles.leftSidebar, isTablet && { width: 84, paddingHorizontal: 6 }]}>
            {/* Rubiklingo Brand Logo */}
            <View style={styles.logoRow}>
              <Text style={styles.logoText}>rubiklingo</Text>
              <View style={styles.cubeBadge}>
                <Text style={styles.cubeBadgeText}>3x3</Text>
              </View>
            </View>

            {/* Nav list */}
            <View style={styles.navList}>
              {NAV_ITEMS.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.navBtn,
                      isActive && styles.navBtnActive,
                      isTablet && { justifyContent: 'center', paddingHorizontal: 0 },
                    ]}
                    onPress={() => handleNavPress(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.navBtnIcon, isActive && styles.navBtnIconActive]}>
                      {item.icon}
                    </Text>
                    {!isTablet && (
                      <Text
                        style={[
                          styles.navBtnLabel,
                          isActive && styles.navBtnLabelActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Bottom 4x4 Cube Promo Card */}
            {!isTablet && (
              <View style={styles.leftPromoCard}>
                <View style={styles.leftPromoIconWrap}>
                  <Text style={{ fontSize: 24 }}>🧊</Text>
                </View>
                <Text style={styles.leftPromoTitle}>Bạn muốn giải Rubik 4x4 không?</Text>
                <Text style={styles.leftPromoSub}>Có Rubiklingo, giải khối nào cũng dễ!</Text>
                <TouchableOpacity
                  style={styles.leftPromoBtn}
                  onPress={() => alert('Khóa học Rubik 4x4 & 2x2 sắp ra mắt!')}
                >
                  <Text style={styles.leftPromoBtnText}>THỬ KHỐI 4X4 NGAY</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* ══════════════════════════════════════════════════════════════════════
            CENTER COLUMN (Duolingo Rubik Learning Journey with Harmonic Path)
        ══════════════════════════════════════════════════════════════════════ */}
        <View style={styles.centerCol}>
          {/* Section Header Banner with Progress Bar */}
          <View style={styles.sectionHeaderBanner}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.sectionHeaderTopRow}>
                <Text style={styles.sectionPartText}>
                  PHẦN 1: CƠ BẢN VỀ RUBIK 3X3 & TẦNG 1
                </Text>
                <View style={styles.sectionPctPill}>
                  <Text style={styles.sectionPctPillText}>{overallPercentage}%</Text>
                </View>
              </View>
              <Text style={styles.sectionTitleText}>
                Làm quen 6 mặt, Ký hiệu & Giải Tầng 1
              </Text>

              {/* Progress bar inside header */}
              <View style={styles.headerProgressBarBg}>
                <View
                  style={[
                    styles.headerProgressBarFill,
                    { width: `${Math.max(8, overallPercentage)}%` as any },
                  ]}
                />
              </View>
              <Text style={styles.headerProgressSubText}>
                Đã hoàn thành {completedCount}/{totalLessons} bài học ({overallPercentage}%)
              </Text>
            </View>

            <TouchableOpacity
              style={styles.guidebookBtn}
              onPress={() => setGuidebookVisible(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.guidebookBtnIcon}>📖</Text>
              <Text style={styles.guidebookBtnText}>HƯỚNG DẪN</Text>
            </TouchableOpacity>
          </View>

          {/* Subtitle Divider Line */}
          <View style={styles.subDividerRow}>
            <View style={styles.subDividerLine} />
            <Text style={styles.subDividerText}>
              Đang học: Bài 3 • Hoàn thiện 4 góc tầng 1
            </Text>
            <View style={styles.subDividerLine} />
          </View>

          {/* Path Scroll View with Uniform Node Spacing */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.pathScrollView}
            contentContainerStyle={styles.pathScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.pathTreeContainer}>
              {/* Connecting Line Between Lessons */}
              <LessonsScreenPathLine
                steps={RUBIK_PATH_STEPS}
                getStepProgress={getStepProgress}
              />

              {RUBIK_PATH_STEPS.map((step) => {
                const { status, pct } = getStepProgress(step);

                // Show right mascot (Rubik Owl) at step-3 peak
                const isRubikOwl = step.id === 'step-3';
                // Show left mascot (Cheerful Cuber) at step-6 peak
                const isCuberStand = step.id === 'step-6';

                // Single Milestone Treasure Chest at center (midpoint)
                if (step.showChest) {
                  return (
                    <View key={step.id} style={styles.chestNodeRow}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => handleStepClick(step)}
                        style={styles.chestTouchWrap}
                      >
                        <Image
                          source={CHEST_ASSET}
                          style={styles.chestImage}
                          resizeMode="contain"
                        />
                        <View style={styles.chestMilestoneBadge}>
                          <Text style={styles.chestMilestoneBadgeText}>
                            {status === 'completed' ? 'ĐÃ MỞ ✓' : 'RƯƠNG F2L 🎁'}
                          </Text>
                        </View>
                        <Text style={styles.chestLabelText}>Mốc hoàn thành 2 tầng đầu</Text>
                      </TouchableOpacity>
                    </View>
                  );
                }

                // Final Trophy Node at the end
                if (step.isTrophy) {
                  return (
                    <View key={step.id} style={styles.trophyNodeRow}>
                      <TouchableOpacity
                        style={[
                          styles.duoPurpleNode,
                          styles.trophyNodeCircle,
                          status === 'completed' && styles.trophyCompleted,
                        ]}
                        activeOpacity={0.85}
                        onPress={() => handleStepClick(step)}
                      >
                        <Text style={{ fontSize: 36 }}>🏆</Text>
                      </TouchableOpacity>
                      <View style={styles.trophyLabelWrap}>
                        <Text style={styles.trophyTitle}>VÔ ĐỊCH RUBIK 3X3</Text>
                        <Text style={styles.trophySub}>Làm chủ toàn bộ phương pháp</Text>
                      </View>
                    </View>
                  );
                }

                return (
                  <View key={step.id} style={styles.stepRow}>
                    {/* Rubik Owl Mascot on right (positioned cleanly outside the node curve) */}
                    {isRubikOwl && (
                      <Animated.View
                        style={[
                          styles.mascotRightWrap,
                          { transform: [{ translateY: mascotHoverAnim }] },
                        ]}
                      >
                        <Image
                          source={RUBIK_OWL_ASSET}
                          style={styles.mascotOwlImg}
                          resizeMode="contain"
                        />
                      </Animated.View>
                    )}

                    {/* Cheerful Cuber Mascot on left (positioned cleanly outside the node curve) */}
                    {isCuberStand && (
                      <Animated.View
                        style={[
                          styles.mascotLeftWrap,
                          { transform: [{ translateY: mascotHoverAnim }] },
                        ]}
                      >
                        <Image
                          source={RUBIK_CUBER_ASSET}
                          style={styles.mascotCuberImg}
                          resizeMode="contain"
                        />
                      </Animated.View>
                    )}

                    {/* Bouncing Callout Bubble above Current Node */}
                    {status === 'current' && (
                      <Animated.View
                        style={[
                          styles.startBubbleContainer,
                          {
                            transform: [
                              { translateX: step.offset },
                              { translateY: startPulseAnim },
                            ],
                          },
                        ]}
                      >
                        <View style={styles.startBubble}>
                          <Text style={styles.startBubbleText}>
                            TIẾP TỤC! ({pct}%)
                          </Text>
                        </View>
                        <View style={styles.startBubbleArrow} />
                      </Animated.View>
                    )}

                    {/* Lesson Node with Outer Progress Ring & % Finished */}
                    <View
                      style={[
                        styles.nodePlacementWrap,
                        { transform: [{ translateX: step.offset }] },
                      ]}
                    >
                      {/* Outer Progress Ring */}
                      <View
                        style={[
                          styles.outerProgressRing,
                          status === 'completed' && styles.outerRingCompleted,
                          status === 'current' && styles.outerRingCurrent,
                          status === 'locked' && styles.outerRingLocked,
                        ]}
                      >
                        <TouchableOpacity
                          style={[
                            styles.duoPurpleNode,
                            status === 'completed' && styles.duoNodeCompleted,
                            status === 'current' && styles.duoNodeCurrent,
                            status === 'locked' && styles.duoNodeLocked,
                          ]}
                          activeOpacity={status === 'locked' ? 0.9 : 0.82}
                          onPress={() => handleStepClick(step)}
                        >
                          <Text
                            style={[
                              styles.duoNodeIconText,
                              status === 'locked' && styles.duoNodeIconTextLocked,
                            ]}
                          >
                            {status === 'completed' ? '✓' : status === 'current' ? '⭐' : '🔒'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* Duolingo % Finished Badge (Attached to bottom edge of circle) */}
                      <View
                        style={[
                          styles.pctBadge,
                          status === 'completed' && styles.pctBadgeCompleted,
                          status === 'current' && styles.pctBadgeCurrent,
                          status === 'locked' && styles.pctBadgeLocked,
                        ]}
                      >
                        <Text
                          style={[
                            styles.pctBadgeText,
                            status === 'locked' && styles.pctBadgeTextLocked,
                          ]}
                        >
                          {status === 'completed' ? '✓ 100%' : `${pct}%`}
                        </Text>
                      </View>

                      {/* Lesson Short Title clearly beneath badge */}
                      <Text
                        style={[
                          styles.stepShortLabel,
                          status === 'locked' && styles.stepShortLabelLocked,
                        ]}
                        numberOfLines={1}
                      >
                        {step.shortLabel}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={{ height: 80 }} />
          </ScrollView>

          {/* Floating Down Button */}
          <TouchableOpacity
            style={styles.floatingDownBtn}
            onPress={() => {
              scrollViewRef.current?.scrollToEnd({ animated: true });
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.floatingDownIcon}>↓</Text>
          </TouchableOpacity>
        </View>

        {/* ══════════════════════════════════════════════════════════════════════
            RIGHT SIDEBAR (Speedcubing Stats, Super, League, Quests, Store)
        ══════════════════════════════════════════════════════════════════════ */}
        {isDesktop && (
          <View style={styles.rightSidebar}>
            {/* Top Status Badges Row */}
            <View style={styles.topStatsRow}>
              {/* Cube 3x3 Badge */}
              <TouchableOpacity style={styles.statItem} activeOpacity={0.7}>
                <Text style={styles.statIcon}>🧊</Text>
                <Text style={styles.statText}>3x3</Text>
              </TouchableOpacity>

              {/* Flame Streak */}
              <TouchableOpacity style={styles.statItem} activeOpacity={0.7}>
                <Text style={styles.statIcon}>🔥</Text>
                <Text style={[styles.statText, { color: DUO_ORANGE }]}>
                  {user?.streak ?? 7}
                </Text>
              </TouchableOpacity>

              {/* Cyan Gems */}
              <TouchableOpacity style={styles.statItem} activeOpacity={0.7}>
                <Text style={styles.statIcon}>💎</Text>
                <Text style={[styles.statText, { color: DUO_BLUE }]}>5427</Text>
              </TouchableOpacity>

              {/* Red Hearts */}
              <TouchableOpacity style={styles.statItem} activeOpacity={0.7}>
                <Text style={styles.statIcon}>❤️</Text>
                <Text style={[styles.statText, { color: DUO_RED }]}>5</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {/* Card 1: Super Rubik (Pro Plan) */}
              <View style={styles.superCard}>
                <View style={styles.superCardTop}>
                  <View style={styles.superBadge}>
                    <Text style={styles.superBadgeText}>SUPER RUBIK</Text>
                  </View>
                  <Image
                    source={SUPER_ASSET}
                    style={styles.superOwlImage}
                    resizeMode="contain"
                  />
                </View>

                <Text style={styles.superTitle}>Thử Rubik Pro miễn phí</Text>
                <Text style={styles.superDesc}>
                  Không giới hạn gợi ý thuật toán 3D, mở khóa toàn bộ 57 OLL & 21 PLL và phân tích bước giải bằng AI!
                </Text>

                <TouchableOpacity
                  style={styles.superBtn}
                  onPress={() => setSuperModalVisible(true)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.superBtnText}>THỬ 1 TUẦN MIỄN PHÍ</Text>
                </TouchableOpacity>
              </View>

              {/* Card 2: Speedcubing Diamond League */}
              <View style={styles.leagueCard}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardHeaderTitle}>Giải đấu Kim Cương</Text>
                  <TouchableOpacity onPress={() => router.push('/achievements')}>
                    <Text style={styles.cardHeaderLink}>XEM GIẢI ĐẤU</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.leagueRow}>
                  <View style={styles.leagueShieldBox}>
                    <Text style={{ fontSize: 32 }}>💎</Text>
                    <View style={styles.leagueAlertBadge}>
                      <Text style={{ fontSize: 10, color: '#fff', fontWeight: '900' }}>!</Text>
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.leagueRankText}>
                      Hạng 15 • PB: <Text style={{ color: DUO_GREEN, fontWeight: '900' }}>15.42s</Text>
                    </Text>
                    <Text style={styles.leagueWarnText}>Cần giải dưới 18s để không xuống hạng!</Text>
                  </View>
                </View>
              </View>

              {/* Card 3: Daily Cuber Quests */}
              <View style={styles.questsCard}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardHeaderTitle}>Nhiệm vụ Cuber hôm nay</Text>
                  <TouchableOpacity onPress={() => alert('Đã hoàn thành 1/3 nhiệm vụ hôm nay!')}>
                    <Text style={styles.cardHeaderLink}>XEM TẤT CẢ</Text>
                  </TouchableOpacity>
                </View>

                {/* Quest 1 */}
                <View style={styles.questRow}>
                  <Text style={styles.questIcon}>⚡</Text>
                  <View style={styles.questContent}>
                    <Text style={styles.questTitle}>Đạt 50 KN giải bài học</Text>
                    <View style={styles.questProgressTrack}>
                      <View style={[styles.questProgressFill, { width: '70%', backgroundColor: DUO_GOLD }]}>
                        <Text style={styles.questProgressLabel}>35 / 50</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.questChestIcon}>📦</Text>
                </View>

                {/* Quest 2 */}
                <View style={styles.questRow}>
                  <Text style={styles.questIcon}>⏱️</Text>
                  <View style={styles.questContent}>
                    <Text style={styles.questTitle}>Luyện xoay khối trong 10 phút</Text>
                    <View style={styles.questProgressTrack}>
                      <View style={[styles.questProgressFill, { width: '40%', backgroundColor: DUO_GOLD }]}>
                        <Text style={styles.questProgressLabel}>4 / 10</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.questChestIcon}>📦</Text>
                </View>

                {/* Quest 3 */}
                <View style={styles.questRow}>
                  <Text style={styles.questIcon}>🧊</Text>
                  <View style={styles.questContent}>
                    <Text style={styles.questTitle}>Làm đúng 5 câu hỏi thuật toán liên tiếp</Text>
                    <View style={styles.questProgressTrack}>
                      <View style={[styles.questProgressFill, { width: '60%', backgroundColor: DUO_GOLD }]}>
                        <Text style={styles.questProgressLabel}>3 / 5</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.questChestIcon}>📦</Text>
                </View>
              </View>

              {/* Card 4: Pro Hardware Store */}
              <View style={styles.adCard}>
                <View style={styles.adMainRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.adHeadline}>Tăng tốc độ với Gan 12 Maglev 3x3.</Text>
                    <TouchableOpacity
                      style={styles.adCtaBtn}
                      onPress={() => router.push('/practice')}
                    >
                      <Text style={styles.adCtaText}>Khám phá ngay</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.adIllustratorBox}>
                    <Text style={styles.adIllustratorText}>🧊</Text>
                  </View>
                </View>
                <View style={styles.adBottomRow}>
                  <Text style={styles.adBrandText}>Speedcubing Pro Store</Text>
                  <TouchableOpacity onPress={() => alert('Gỡ quảng cáo bằng gói Rubik Super!')}>
                    <Text style={styles.adDismissText}>GỠ QUẢNG CÁO</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        )}
      </View>

      {/* Mobile Bottom Navigation fallback */}
      {!isDesktop && !isTablet && (
        <BottomNavigation activeRoute="/lessons" />
      )}

      {/* ── Lesson Start Popover Modal ─────────────────────────────────────── */}
      <Modal visible={!!selectedStep} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.lessonPopoverCard}>
            <View style={styles.lessonPopoverTop}>
              <View style={styles.lessonPopoverBadge}>
                <Text style={styles.lessonPopoverBadgeText}>
                  {selectedStep && getStepProgress(selectedStep).status === 'completed'
                    ? 'BÀI HỌC ĐÃ HOÀN THÀNH (100%)'
                    : selectedStep && getStepProgress(selectedStep).status === 'current'
                    ? `ĐANG HỌC (${getStepProgress(selectedStep).pct}%)`
                    : 'BÀI HỌC CHƯA MỞ KHÓA'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedStep(null)}>
                <Text style={{ fontSize: 20, color: DUO_TEXT_MUTED, fontWeight: '900' }}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.lessonPopoverTitle}>{selectedStep?.title}</Text>
            <Text style={styles.lessonPopoverSub}>{selectedStep?.subtitle}</Text>

            <View style={styles.lessonPopoverRewardRow}>
              <View style={styles.rewardPill}>
                <Text style={styles.rewardPillText}>⚡ +{selectedStep?.xpReward} KN</Text>
              </View>
              <View style={styles.rewardPill}>
                <Text style={styles.rewardPillText}>⏱️ ~8 Phút</Text>
              </View>
              <View style={styles.rewardPill}>
                <Text style={styles.rewardPillText}>🧊 Mô hình 3D tương tác</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.lessonPopoverStartBtn}
              onPress={handleStartLesson}
              activeOpacity={0.85}
            >
              <Text style={styles.lessonPopoverStartBtnText}>
                {selectedStep && getStepProgress(selectedStep).status === 'completed'
                  ? 'ÔN TẬP LẠI (+15 KN)'
                  : `BẮT ĐẦU (+${selectedStep?.xpReward} KN)`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Rubik Guidebook Modal ─────────────────────────────────────────── */}
      <Modal visible={guidebookVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.guidebookModal}>
            <View style={styles.guidebookHeader}>
              <Text style={styles.guidebookTitle}>📖 SỔ TAY HƯỚNG DẪN RUBIK 3X3</Text>
              <TouchableOpacity onPress={() => setGuidebookVisible(false)}>
                <Text style={{ fontSize: 22, color: DUO_TEXT_MUTED, fontWeight: '900' }}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={{ padding: 20 }}>
              <Text style={styles.guidebookSection}>1. Quy ước 6 mặt & Ký hiệu xoay</Text>
              <Text style={styles.guidebookBody}>
                • <Text style={{ color: DUO_BLUE, fontWeight: '900' }}>U (Up)</Text>: Mặt trên (Trắng hoặc Vàng){'\n'}
                • <Text style={{ color: DUO_BLUE, fontWeight: '900' }}>D (Down)</Text>: Mặt dưới{'\n'}
                • <Text style={{ color: DUO_GREEN, fontWeight: '900' }}>F (Front)</Text>: Mặt trước nhìn thẳng{'\n'}
                • <Text style={{ color: DUO_GREEN, fontWeight: '900' }}>B (Back)</Text>: Mặt sau lưng{'\n'}
                • <Text style={{ color: DUO_ORANGE, fontWeight: '900' }}>R (Right)</Text>: Mặt bên phải{'\n'}
                • <Text style={{ color: DUO_ORANGE, fontWeight: '900' }}>L (Left)</Text>: Mặt bên trái
              </Text>

              <Text style={styles.guidebookSection}>2. Ký hiệu chiều quay</Text>
              <Text style={styles.guidebookBody}>
                • <Text style={{ color: DUO_GOLD, fontWeight: '900' }}>X</Text>: Quay thuận chiều kim đồng hồ 90°{'\n'}
                • <Text style={{ color: DUO_GOLD, fontWeight: '900' }}>X' (Prime)</Text>: Quay ngược chiều kim đồng hồ 90°{'\n'}
                • <Text style={{ color: DUO_GOLD, fontWeight: '900' }}>X2</Text>: Quay 180°
              </Text>

              <Text style={styles.guidebookSection}>3. Sexy Move - Công thức thần thánh</Text>
              <View style={styles.formulaBox}>
                <Text style={styles.formulaText}>R   U   R'   U'</Text>
              </View>
              <Text style={styles.guidebookBody}>
                Lặp lại đúng 6 lần thuật toán này sẽ đưa khối Rubik trở lại hình dạng ban đầu!
              </Text>

              <Text style={styles.guidebookSection}>4. Quy tắc màu đối xứng</Text>
              <Text style={styles.guidebookBody}>
                • <Text style={{ color: '#FFF' }}>Trắng</Text> luôn đối diện <Text style={{ color: DUO_GOLD }}>Vàng</Text>{'\n'}
                • <Text style={{ color: DUO_GREEN }}>Xanh lá</Text> luôn đối diện <Text style={{ color: DUO_BLUE }}>Xanh dương</Text>{'\n'}
                • <Text style={{ color: DUO_ORANGE }}>Cam</Text> luôn đối diện <Text style={{ color: DUO_RED }}>Đỏ</Text>
              </Text>
            </ScrollView>
            <TouchableOpacity
              style={styles.guidebookCloseBtn}
              onPress={() => setGuidebookVisible(false)}
            >
              <Text style={styles.guidebookCloseBtnText}>ĐÃ HIỂU CÔNG THỨC</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Super Modal ─────────────────────────────────────────────────── */}
      <Modal visible={superModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.superModalCard}>
            <Image
              source={SUPER_ASSET}
              style={{ width: 110, height: 110, alignSelf: 'center', marginBottom: 12 }}
              resizeMode="contain"
            />
            <Text style={styles.superModalHeading}>Nâng cấp Rubik Super!</Text>
            <Text style={styles.superModalSub}>
              Học giải Rubik không giới hạn, xem lời giải 3D bằng AI, mở khóa toàn bộ 57 công thức OLL và 21 PLL nâng cao!
            </Text>
            <TouchableOpacity
              style={styles.superModalActionBtn}
              onPress={() => {
                setSuperModalVisible(false);
                alert('🎉 Bạn đã kích hoạt 1 tuần dùng thử Rubik Super thành công!');
              }}
            >
              <Text style={styles.superModalActionText}>THỬ 1 TUẦN MIỄN PHÍ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ marginTop: 14, alignItems: 'center' }}
              onPress={() => setSuperModalVisible(false)}
            >
              <Text style={{ color: DUO_TEXT_MUTED, fontWeight: '800' }}>ĐỂ SAU</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ─── Styles matching exact Duolingo Web ──────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DUO_BG,
    alignItems: 'center', // Centers the 3-column desktop layout on wide screens
  },
  layoutRow: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    maxWidth: 1240, // Keeps the 3-column container proportional on 2560px monitors
    justifyContent: 'center',
  },

  // ── LEFT SIDEBAR ──────────────────────────────────────────────────────
  leftSidebar: {
    width: 250,
    backgroundColor: DUO_SIDEBAR_BG,
    borderRightWidth: 2,
    borderRightColor: DUO_BORDER,
    paddingTop: 24,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 24,
    gap: 8,
  },
  logoText: {
    fontFamily: Platform.OS === 'web' ? 'Nunito, sans-serif' : undefined,
    fontSize: 28,
    fontWeight: '900',
    color: DUO_GREEN,
    letterSpacing: -1,
  },
  cubeBadge: {
    backgroundColor: 'rgba(88,204,2,0.15)',
    borderWidth: 1.5,
    borderColor: DUO_GREEN,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  cubeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: DUO_GREEN,
  },
  navList: {
    gap: 4,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 16,
  },
  navBtnActive: {
    borderWidth: 2,
    borderColor: '#1899D6',
    backgroundColor: 'rgba(24,153,214,0.08)',
  },
  navBtnIcon: {
    fontSize: 22,
    color: DUO_TEXT_MUTED,
  },
  navBtnIconActive: {
    color: '#1899D6',
  },
  navBtnLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: DUO_TEXT_MUTED,
    letterSpacing: 0.8,
  },
  navBtnLabelActive: {
    color: '#1899D6',
  },
  leftPromoCard: {
    backgroundColor: DUO_CARD_BG,
    borderWidth: 2,
    borderColor: DUO_BORDER,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  leftPromoIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E2B35',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  leftPromoTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: DUO_TEXT,
    textAlign: 'center',
    marginBottom: 4,
  },
  leftPromoSub: {
    fontSize: 11,
    color: DUO_TEXT_MUTED,
    textAlign: 'center',
    marginBottom: 10,
  },
  leftPromoBtn: {
    width: '100%',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: DUO_BORDER,
    backgroundColor: '#1A2C38',
    alignItems: 'center',
  },
  leftPromoBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: DUO_BLUE,
    letterSpacing: 0.5,
  },

  // ── CENTER COLUMN ─────────────────────────────────────────────────────
  centerCol: {
    flex: 1,
    maxWidth: 620,
    backgroundColor: DUO_BG,
    alignItems: 'center',
    position: 'relative',
  },

  // Header Banner
  sectionHeaderBanner: {
    width: '92%',
    marginTop: 16,
    backgroundColor: DUO_PURPLE_BG,
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  sectionHeaderLeft: {
    flex: 1,
    marginRight: 14,
  },
  sectionHeaderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionPartText: {
    fontSize: 11,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.6,
  },
  sectionPctPill: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  sectionPctPillText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  sectionTitleText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerProgressBarBg: {
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  headerProgressBarFill: {
    height: '100%',
    backgroundColor: DUO_GREEN,
    borderRadius: 4,
  },
  headerProgressSubText: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.8)',
  },
  guidebookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  guidebookBtnIcon: {
    fontSize: 14,
  },
  guidebookBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  subDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '92%',
    marginVertical: 18,
    gap: 12,
  },
  subDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#202F36',
  },
  subDividerText: {
    fontSize: 12,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
  },
  pathScrollView: {
    width: '100%',
    flex: 1,
  },
  pathScrollContent: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  pathTreeContainer: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    position: 'relative',
  },

  // Uniform Step Row with Consistent Vertical Spacing
  stepRow: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 10,
    position: 'relative',
    height: 116,
    justifyContent: 'center',
    zIndex: 2,
  },

  // Node Placement & Ring
  nodePlacementWrap: {
    alignItems: 'center',
    position: 'relative',
  },
  outerProgressRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 3,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRingCompleted: {
    borderColor: DUO_GOLD,
    shadowColor: DUO_GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  outerRingCurrent: {
    borderColor: DUO_BLUE,
    borderStyle: 'dashed',
  },
  outerRingLocked: {
    borderColor: '#202F36',
  },

  // Duolingo Purple Node
  duoPurpleNode: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: DUO_PURPLE,
    borderWidth: 2,
    borderColor: DUO_PURPLE_LIGHT,
    borderBottomWidth: 6,
    borderBottomColor: DUO_PURPLE_DARK,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  duoNodeCompleted: {
    backgroundColor: DUO_GOLD,
    borderColor: '#FFE066',
    borderBottomColor: DUO_GOLD_DARK,
  },
  duoNodeCurrent: {
    backgroundColor: DUO_PURPLE,
    borderColor: '#FFFFFF',
    borderBottomColor: DUO_PURPLE_DARK,
    transform: [{ scale: 1.05 }],
  },
  duoNodeLocked: {
    backgroundColor: DUO_LOCKED_NODE,
    borderColor: '#3D4F59',
    borderBottomColor: DUO_LOCKED_BORDER,
  },
  duoNodeIconText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  duoNodeIconTextLocked: {
    opacity: 0.45,
    fontSize: 22,
  },

  // Duolingo % Finished Badge (flows directly below the circle with no overlap)
  pctBadge: {
    marginTop: -14,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 2,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  pctBadgeCompleted: {
    backgroundColor: DUO_GREEN,
    borderColor: '#3D8B02',
  },
  pctBadgeCurrent: {
    backgroundColor: DUO_BLUE,
    borderColor: '#1580B5',
  },
  pctBadgeLocked: {
    backgroundColor: '#1E2A32',
    borderColor: '#2F404D',
  },
  pctBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  pctBadgeTextLocked: {
    color: DUO_TEXT_MUTED,
  },

  // Step Label beneath badge
  stepShortLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: DUO_TEXT,
    marginTop: 6,
    textAlign: 'center',
    maxWidth: 140,
    lineHeight: 16,
  },
  stepShortLabelLocked: {
    color: DUO_TEXT_MUTED,
    opacity: 0.65,
  },

  // Bouncing Callout Bubble above current node
  startBubbleContainer: {
    position: 'absolute',
    top: -38,
    alignItems: 'center',
    zIndex: 20,
  },
  startBubble: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  startBubbleText: {
    fontSize: 11,
    fontWeight: '900',
    color: DUO_BLUE_DARK,
    letterSpacing: 0.5,
  },
  startBubbleArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
  },

  // Mascots positioned cleanly outside the node curve with zero overlap
  mascotRightWrap: {
    position: 'absolute',
    right: -10,
    top: -15,
    zIndex: 5,
  },
  mascotOwlImg: {
    width: 120,
    height: 120,
  },
  mascotLeftWrap: {
    position: 'absolute',
    left: -10,
    top: -25,
    zIndex: 5,
  },
  mascotCuberImg: {
    width: 110,
    height: 140,
  },

  // Milestone Chest
  chestNodeRow: {
    alignItems: 'center',
    marginVertical: 16,
    position: 'relative',
    zIndex: 2,
  },
  chestTouchWrap: {
    alignItems: 'center',
  },
  chestImage: {
    width: 90,
    height: 80,
  },
  chestMilestoneBadge: {
    backgroundColor: 'rgba(255,200,0,0.18)',
    borderWidth: 1.5,
    borderColor: DUO_GOLD,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 4,
  },
  chestMilestoneBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: DUO_GOLD,
  },
  chestLabelText: {
    fontSize: 11,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
    marginTop: 4,
  },

  // Final Trophy Node
  trophyNodeRow: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
    position: 'relative',
    zIndex: 2,
  },
  trophyNodeCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: DUO_PURPLE,
    borderColor: DUO_GOLD,
    borderBottomColor: DUO_PURPLE_DARK,
  },
  trophyCompleted: {
    backgroundColor: DUO_GOLD,
    borderColor: '#FFF',
  },
  trophyLabelWrap: {
    alignItems: 'center',
    marginTop: 8,
  },
  trophyTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: DUO_GOLD,
    letterSpacing: 0.8,
  },
  trophySub: {
    fontSize: 11,
    color: DUO_TEXT_MUTED,
    marginTop: 2,
  },

  // Floating Down Button
  floatingDownBtn: {
    position: 'absolute',
    bottom: 24,
    right: 28,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: DUO_BG,
    borderWidth: 2,
    borderColor: '#202F36',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingDownIcon: {
    fontSize: 18,
    fontWeight: '900',
    color: DUO_BLUE,
  },

  // ── RIGHT SIDEBAR ─────────────────────────────────────────────────────
  rightSidebar: {
    width: 350,
    backgroundColor: DUO_SIDEBAR_BG,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.06)',
    paddingTop: 16,
    paddingHorizontal: 18,
  },
  topStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statIcon: { fontSize: 18 },
  statText: {
    fontSize: 14,
    fontWeight: '900',
    color: DUO_TEXT_MUTED,
  },

  // Super Card
  superCard: {
    backgroundColor: '#172228',
    borderWidth: 2,
    borderColor: DUO_CARD_BORDER,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  superCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  superBadge: {
    backgroundColor: 'rgba(88,204,2,0.18)',
    borderWidth: 1.5,
    borderColor: DUO_GREEN,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  superBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: DUO_GREEN,
    letterSpacing: 1,
  },
  superOwlImage: {
    width: 60,
    height: 60,
  },
  superTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: DUO_TEXT,
    marginBottom: 6,
  },
  superDesc: {
    fontSize: 12,
    lineHeight: 18,
    color: DUO_TEXT_MUTED,
    marginBottom: 14,
  },
  superBtn: {
    backgroundColor: '#3B82F6',
    borderBottomWidth: 4,
    borderBottomColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  superBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  // Diamond League Card
  leagueCard: {
    backgroundColor: '#172228',
    borderWidth: 2,
    borderColor: DUO_CARD_BORDER,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardHeaderTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: DUO_TEXT,
  },
  cardHeaderLink: {
    fontSize: 12,
    fontWeight: '900',
    color: DUO_BLUE,
    letterSpacing: 0.5,
  },
  leagueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  leagueShieldBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#1E2D38',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  leagueAlertBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: DUO_RED,
    borderWidth: 2,
    borderColor: '#172228',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leagueRankText: {
    fontSize: 13,
    fontWeight: '700',
    color: DUO_TEXT,
    marginBottom: 2,
  },
  leagueWarnText: {
    fontSize: 12,
    fontWeight: '800',
    color: DUO_RED,
  },

  // Daily Quests Card
  questsCard: {
    backgroundColor: '#172228',
    borderWidth: 2,
    borderColor: DUO_CARD_BORDER,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  questRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 10,
  },
  questIcon: {
    fontSize: 22,
  },
  questContent: {
    flex: 1,
  },
  questTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: DUO_TEXT,
    marginBottom: 6,
  },
  questProgressTrack: {
    height: 12,
    backgroundColor: '#25343E',
    borderRadius: 6,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  questProgressFill: {
    height: '100%',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questProgressLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#000000',
  },
  questChestIcon: {
    fontSize: 20,
  },

  // Ad Box
  adCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  adMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  adHeadline: {
    fontSize: 15,
    fontWeight: '900',
    color: '#000000',
    lineHeight: 20,
    marginBottom: 10,
  },
  adCtaBtn: {
    backgroundColor: '#0055FF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  adCtaText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  adIllustratorBox: {
    width: 70,
    height: 70,
    backgroundColor: '#1E2D38',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adIllustratorText: {
    fontSize: 32,
  },
  adBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    paddingTop: 10,
  },
  adBrandText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#333333',
  },
  adDismissText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#888888',
  },

  // Lesson Popover Card Modal
  lessonPopoverCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#1A2930',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: DUO_CARD_BORDER,
    padding: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  lessonPopoverTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  lessonPopoverBadge: {
    backgroundColor: 'rgba(168,85,247,0.18)',
    borderWidth: 1.5,
    borderColor: DUO_PURPLE,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  lessonPopoverBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: DUO_PURPLE_LIGHT,
    letterSpacing: 0.8,
  },
  lessonPopoverTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: DUO_TEXT,
    marginBottom: 6,
  },
  lessonPopoverSub: {
    fontSize: 13,
    lineHeight: 19,
    color: DUO_TEXT_MUTED,
    marginBottom: 16,
  },
  lessonPopoverRewardRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  rewardPill: {
    backgroundColor: '#152228',
    borderWidth: 1,
    borderColor: DUO_BORDER,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  rewardPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: DUO_GOLD,
  },
  lessonPopoverStartBtn: {
    backgroundColor: DUO_GREEN,
    borderBottomWidth: 4,
    borderBottomColor: DUO_GREEN_DARK,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  lessonPopoverStartBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  guidebookModal: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#1A2930',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: DUO_CARD_BORDER,
    overflow: 'hidden',
    maxHeight: '82%',
  },
  guidebookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: DUO_BORDER,
    backgroundColor: '#152228',
  },
  guidebookTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: DUO_TEXT,
  },
  guidebookSection: {
    fontSize: 14,
    fontWeight: '900',
    color: DUO_PURPLE_LIGHT,
    marginBottom: 8,
    marginTop: 12,
  },
  guidebookBody: {
    fontSize: 13,
    lineHeight: 22,
    color: DUO_TEXT,
    marginBottom: 8,
  },
  formulaBox: {
    backgroundColor: '#0F181D',
    borderRadius: 12,
    padding: 14,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: DUO_BORDER,
    alignItems: 'center',
  },
  formulaText: {
    fontSize: 18,
    fontWeight: '900',
    color: DUO_GOLD,
    letterSpacing: 4,
  },
  guidebookCloseBtn: {
    backgroundColor: DUO_GREEN,
    borderBottomWidth: 4,
    borderBottomColor: DUO_GREEN_DARK,
    margin: 18,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  guidebookCloseBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  superModalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#1A2930',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: DUO_CARD_BORDER,
    padding: 24,
    alignItems: 'center',
  },
  superModalHeading: {
    fontSize: 20,
    fontWeight: '900',
    color: DUO_TEXT,
    marginBottom: 8,
    textAlign: 'center',
  },
  superModalSub: {
    fontSize: 13,
    lineHeight: 20,
    color: DUO_TEXT_MUTED,
    textAlign: 'center',
    marginBottom: 20,
  },
  superModalActionBtn: {
    width: '100%',
    backgroundColor: '#3B82F6',
    borderBottomWidth: 4,
    borderBottomColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  superModalActionText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
});

export default LessonsScreen;
