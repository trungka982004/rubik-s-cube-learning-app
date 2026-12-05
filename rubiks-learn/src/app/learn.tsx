import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  Modal,
  Image,
} from 'react-native';
import SharedLayout from '@/components/SharedLayout';
import { Colors, Spacing, Radius, Layout, Bevel } from '@/constants/designTokens';
import { router } from 'expo-router';
import AudioService from '@/utils/AudioUtils';
import useGameStore from '@/store/gameStore';
import { CFOP_SECTIONS, CFOPSection, CFOPUnit, CFOPLesson } from '@/data/cfopCurriculum';

// ─── Mascot Assets ───────────────────────────────────────────────────
const MASCOT_OWL = require('@/assets/images/rubik_mascot_owl.png');
const MASCOT_CUBER = require('@/assets/images/rubik_cuber_standing.png');
const MASCOT_SUPER = require('@/assets/images/duo_super.png');
const MASCOT_LILY = require('@/assets/images/duo_lily.png');
const CHEST_IMG = require('@/assets/images/duo_chest.png');

// ─── Material Icon (Web only) ────────────────────────────────────────
function MI({ name, size = 20, color, filled = false }: {
  name: string; size?: number; color?: string; filled?: boolean;
}) {
  if (Platform.OS !== 'web') return null;
  return (
    <span
      className={`material-symbols-outlined${filled ? ' filled' : ''}`}
      style={{ fontSize: size, color: color || '#FFFFFF', userSelect: 'none' as any }}
    >{name}</span>
  );
}

// ─── Node Types & Helpers ────────────────────────────────────────────
function getNodeIcon(lesson: CFOPLesson, isCompleted: boolean) {
  if (isCompleted) {
    if (lesson.lessonNum === 1) return 'menu_book';
    if (lesson.lessonNum === 2) return 'headphones';
    if (lesson.lessonNum === 3) return 'extension';
    if (lesson.lessonNum === 4) return 'bolt';
    return 'check';
  }
  if (lesson.status === 'active') return 'star';
  if (lesson.status === 'bonus') return 'extension';
  if (lesson.lessonNum === 1) return 'menu_book';
  if (lesson.lessonNum === 2) return 'headphones';
  if (lesson.lessonNum === 3) return 'extension';
  if (lesson.lessonNum === 4) return 'bolt';
  return 'lock';
}

// ─── Lesson Path Line Connector (Duolingo Style Winding Line) ────────
function LessonPathLine({
  unitIndex,
  accentColor,
  bevelColor,
  lessons,
  getDynamicLessonStatus,
}: {
  unitIndex: number;
  accentColor: string;
  bevelColor: string;
  lessons: CFOPLesson[];
  getDynamicLessonStatus: (lesson: CFOPLesson) => 'completed' | 'active' | 'locked' | 'chest';
}) {
  const isRightCurve = unitIndex % 2 === 0;
  const directionMultiplier = isRightCurve ? 1 : -1;
  const offsets = [0, 45, 80, 45, 0];
  const yCoords = [55, 147, 239, 331, 426];
  const cx = 150; // canvas center X (canvas width = 300)

  // 5 node center points
  const points = offsets.map((off, i) => ({
    x: cx + off * directionMultiplier,
    y: yCoords[i],
  }));

  // Build 4 segment curves (cubic bezier)
  const segments = [0, 1, 2, 3].map((i) => {
    const p1 = points[i];
    const p2 = points[i + 1];
    const dy = p2.y - p1.y;
    const c1 = { x: p1.x, y: p1.y + dy * 0.5 };
    const c2 = { x: p2.x, y: p2.y - dy * 0.5 };
    const d = `M ${p1.x} ${p1.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;

    // Segment i connects lesson i to lesson i + 1.
    // It is marked completed if lesson i has been completed.
    const isCompleted = getDynamicLessonStatus(lessons[i]) === 'completed';
    return { p1, p2, c1, c2, d, isCompleted };
  });

  const fullTrackD = `M ${points[0].x} ${points[0].y} ` + segments.map(
    s => `C ${s.c1.x} ${s.c1.y}, ${s.c2.x} ${s.c2.y}, ${s.p2.x} ${s.p2.y}`
  ).join(' ');

  if (Platform.OS === 'web') {
    return (
      <View style={styles.pathLineContainer} pointerEvents="none">
        <svg
          width={300}
          height={484}
          viewBox="0 0 300 484"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: 'visible', pointerEvents: 'none' as any }}
        >
          {/* Base Track Shadow / 3D Bevel */}
          <path
            d={fullTrackD}
            stroke="#CECECE"
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(0, 4)"
          />

          {/* Base Neutral Gray Track */}
          <path
            d={fullTrackD}
            stroke="#E5E5E5"
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Completed Segments (colored with unit accent / vibrant green) */}
          {segments.map((seg, idx) => {
            if (!seg.isCompleted) return null;
            return (
              <g key={`completed-seg-${idx}`}>
                {/* Completed Bevel / Shadow */}
                <path
                  d={seg.d}
                  stroke={bevelColor || '#46A302'}
                  strokeWidth={18}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(0, 4)"
                />
                {/* Completed Main Stroke */}
                <path
                  d={seg.d}
                  stroke={accentColor || '#58CC02'}
                  strokeWidth={14}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Subtle Inner Highlight */}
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

  // Native fallback (iOS / Android) using rotated View lines
  return (
    <View style={styles.pathLineContainer} pointerEvents="none">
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
              backgroundColor: seg.isCompleted ? (accentColor || '#58CC02') : '#E5E5E5',
              borderBottomWidth: 4,
              borderBottomColor: seg.isCompleted ? (bevelColor || '#46A302') : '#CECECE',
              transform: [{ rotate: `${angle}deg` }],
            }}
          />
        );
      })}
    </View>
  );
}

// ─── Tactile 3D Duolingo Quest Node ──────────────────────────────────
function QuestNode({ 
  lesson, 
  index, 
  unitIndex,
  accentColor,
  bevelColor,
  onPress 
}: { 
  lesson: CFOPLesson; 
  index: number; 
  unitIndex: number;
  accentColor: string;
  bevelColor: string;
  onPress: () => void;
}) {
  const isRightCurve = unitIndex % 2 === 0;
  const directionMultiplier = isRightCurve ? 1 : -1;
  const offsets = [0, 45, 80, 45, 0];
  const offset = (offsets[index] || 0) * directionMultiplier;

  const isChest = lesson.lessonNum === 5;
  const isActive = lesson.status === 'active';
  const isCompleted = lesson.status === 'completed';
  const isLocked = lesson.status === 'locked';

  let nodeBg = '#E5E5E5';
  let nodeBevel = '#CECECE';
  let iconColor = '#AFAFAF';

  if (isCompleted) {
    nodeBg = isChest ? '#FFC800' : '#58CC02';
    nodeBevel = isChest ? '#E5A500' : '#46A302';
    iconColor = '#FFFFFF';
  } else if (isActive) {
    nodeBg = accentColor || '#58CC02';
    nodeBevel = bevelColor || '#46A302';
    iconColor = '#FFFFFF';
  } else if (isChest && !isLocked) {
    nodeBg = '#FF9600';
    nodeBevel = '#CC7800';
    iconColor = '#FFFFFF';
  }

  const iconName = getNodeIcon(lesson, isCompleted);

  return (
    <View style={[styles.nodeWrapper, { transform: [{ translateX: offset }] }]}>
      {/* Floating 'BẮT ĐẦU' speech bubble for active node */}
      {isActive && (
        <View style={styles.activeFloatingLabel}>
          <Text style={[styles.activeFloatingText, { color: accentColor }]}>BẮT ĐẦU</Text>
          <View style={styles.activeFloatingCaret} />
        </View>
      )}

      {/* 3D Round Stone Button */}
      <TouchableOpacity
        style={[
          styles.nodeBtn,
          { backgroundColor: nodeBg, borderBottomColor: nodeBevel },
          isActive && styles.nodeBtnActive,
          isChest && styles.nodeChestPlatform,
          isLocked && styles.nodeLocked,
        ]}
        onPress={() => {
          AudioService.playSound('click');
          onPress();
        }}
        activeOpacity={0.8}
      >
        <View style={styles.nodeCrescentShine} />

        {isChest ? (
          <Image 
            source={CHEST_IMG} 
            style={[
              styles.chestImage, 
              isCompleted && { opacity: 0.75 },
              isLocked && { opacity: 0.35 }
            ]} 
            resizeMode="contain" 
          />
        ) : (
          <MI 
            name={iconName} 
            size={isActive ? 32 : 26} 
            color={iconColor} 
            filled={isCompleted || isActive} 
          />
        )}
      </TouchableOpacity>
    </View>
  );
}

// ─── Unit Banner Component (100% Real Duolingo Style) ────────────────
function UnitBanner({ 
  unit, 
  onGuidePress,
  onSectionClick
}: { 
  unit: CFOPUnit; 
  onGuidePress: () => void;
  onSectionClick: () => void;
}) {
  return (
    <View style={[styles.unitBanner, { backgroundColor: unit.accentColor, borderBottomColor: unit.bevelColor }]}>
      <View style={styles.unitBannerHeader}>
        <TouchableOpacity 
          style={styles.unitBannerLeft} 
          onPress={onSectionClick}
          activeOpacity={0.8}
        >
          <View style={styles.unitSectionTagRow}>
            <Text style={styles.unitSectionTag}>
              ← PHẦN {unit.sectionNum}, CỬA {unit.unitNum}
            </Text>
            <View style={styles.unitSectionChangeBadge}>
              <Text style={styles.unitSectionChangeText}>ĐỔI PHẦN ▾</Text>
            </View>
          </View>
          <Text style={styles.unitMainTitle}>
            {unit.title}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.unitGuideBtn} 
          onPress={onGuidePress} 
          activeOpacity={0.8}
        >
          <MI name="menu_book" size={20} color="#FFFFFF" />
          <Text style={styles.unitGuideText}>HƯỚNG DẪN</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Mascot Vignette beside Path ─────────────────────────────────────
function MascotSideDecoration({ unitIndex }: { unitIndex: number }) {
  const isRightCurve = unitIndex % 2 === 0;
  const isLeftPlacement = isRightCurve;

  const mascots = [
    { source: MASCOT_OWL, width: 110, height: 115 },
    { source: MASCOT_CUBER, width: 105, height: 120 },
    { source: MASCOT_SUPER, width: 115, height: 115 },
    { source: MASCOT_LILY, width: 110, height: 120 },
    { source: MASCOT_OWL, width: 110, height: 115 },
  ];

  const current = mascots[unitIndex % mascots.length];

  return (
    <View 
      style={[
        styles.mascotContainer, 
        isLeftPlacement ? { left: 16 } : { right: 16 },
        { top: 50 }
      ]}
      pointerEvents="none"
    >
      <Image 
        source={current.source} 
        style={{ width: current.width, height: current.height }} 
        resizeMode="contain" 
      />
      <View style={styles.mascotGroundShadow} />
    </View>
  );
}

export default function LearnScreen() {
  const [selectedSectionNum, setSelectedSectionNum] = useState<number>(1);
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [selectedGuideUnit, setSelectedGuideUnit] = useState<CFOPUnit | null>(null);
  const [chestModal, setChestModal] = useState<{ open: boolean; unit: CFOPUnit } | null>(null);
  const [activePopupLesson, setActivePopupLesson] = useState<{ lesson: CFOPLesson; unit: CFOPUnit } | null>(null);
  const [resetConfirmModal, setResetConfirmModal] = useState(false);
  
  const { addXP, lessonProgress, resetLessonProgress, addLessonProgress } = useGameStore();

  const completedSet = useMemo(() => {
    return new Set(lessonProgress.filter((p) => p.completed).map((p) => p.lessonId));
  }, [lessonProgress]);

  const allLessonIds = useMemo(() => {
    return CFOP_SECTIONS.flatMap((s) => s.units.flatMap((u) => u.lessons.map((l) => l.id)));
  }, []);

  const getDynamicLessonStatus = (lesson: CFOPLesson): 'completed' | 'active' | 'locked' | 'chest' => {
    const isLessonCompleted = completedSet.has(lesson.id);

    // 1. If this is a chest node (lessonNum === 5):
    if (lesson.lessonNum === 5) {
      if (isLessonCompleted) {
        return 'completed';
      }
      // Check if the 4 learning lessons in this unit are completed
      const uPrefix = `${lesson.sectionNum}-${lesson.unitNum}`;
      const allPrevInUnitDone = [1, 2, 3, 4].every((n) => completedSet.has(`${uPrefix}-${n}`));
      return allPrevInUnitDone ? 'chest' : 'locked';
    }

    // 2. If standard lesson (1..4) is already completed:
    if (isLessonCompleted) {
      return 'completed';
    }

    // 3. The very first lesson (1-1-1) is active by default
    if (lesson.sectionNum === 1 && lesson.unitNum === 1 && lesson.lessonNum === 1) {
      return 'active';
    }

    // 4. If this is lesson 1 of any unit (e.g. 1-2-1):
    if (lesson.lessonNum === 1) {
      let prevSec = lesson.sectionNum;
      let prevUnit = lesson.unitNum - 1;
      if (prevUnit === 0) {
        prevSec = lesson.sectionNum - 1;
        prevUnit = 5;
      }

      if (prevSec >= 1) {
        // If either lesson 4 or chest 5 of the previous unit is finished, OPEN THIS UNIT!
        const prevL4 = `${prevSec}-${prevUnit}-4`;
        const prevL5 = `${prevSec}-${prevUnit}-5`;
        if (completedSet.has(prevL4) || completedSet.has(prevL5)) {
          return 'active';
        }
      }
      return 'locked';
    }

    // 5. If this is lesson 2, 3, 4 in the unit:
    const prevInUnit = `${lesson.sectionNum}-${lesson.unitNum}-${lesson.lessonNum - 1}`;
    if (completedSet.has(prevInUnit)) {
      return 'active';
    }

    return 'locked';
  };

  const handleResetAllProgress = () => {
    AudioService.playSound('click');
    resetLessonProgress();
    setResetConfirmModal(false);
    setSelectedSectionNum(1);
  };

  const activeSection: CFOPSection = CFOP_SECTIONS.find(
    (s) => s.sectionNum === selectedSectionNum
  ) || CFOP_SECTIONS[0];

  const handleOpenChest = (lesson: CFOPLesson, unit: CFOPUnit) => {
    AudioService.playSound('success');
    if (!completedSet.has(lesson.id)) {
      addXP(50);
      addLessonProgress({
        lessonId: lesson.id,
        completed: true,
        score: 100,
        attempts: 1,
        timeSpent: 10,
        completedAt: new Date().toISOString(),
      });
    }
    setChestModal({ open: true, unit });
  };

  const handleNodeClick = (lesson: CFOPLesson, unit: CFOPUnit) => {
    if (lesson.lessonNum === 5) {
      if (lesson.status === 'locked') {
        AudioService.playSound('failure');
        if (typeof window !== 'undefined') {
          window.alert(`Hãy hoàn thành các bài học của Cửa ${unit.unitNum} trước để mở khóa Rương Báu!`);
        }
        return;
      }
      handleOpenChest(lesson, unit);
    } else {
      setActivePopupLesson({ lesson, unit });
    }
  };

  const handleSelectSection = (secNum: number) => {
    AudioService.playSound('click');
    setSelectedSectionNum(secNum);
    setSectionModalOpen(false);
  };

  const getSectionIcon = (num: number) => {
    switch(num) {
      case 1: return '🧩';
      case 2: return '⚡';
      case 3: return '🔥';
      case 4: return '✨';
      case 5: return '🏆';
      default: return '🧊';
    }
  };

  return (
    <SharedLayout>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.layout}>
          
          {/* ── LEFT COLUMN: The Duolingo Learning Path Map ── */}
          <View style={styles.mainColumn}>

            {/* ── 1. Top Section Selector Banner ── */}
            <TouchableOpacity 
              style={[
                styles.topSectionCard, 
                { backgroundColor: activeSection.accentColor, borderBottomColor: activeSection.bevelColor }
              ]}
              onPress={() => setSectionModalOpen(true)}
              activeOpacity={0.88}
            >
              <View style={styles.topSectionCardLeft}>
                <View style={styles.topSectionIconBadge}>
                  <Text style={{ fontSize: 24 }}>{getSectionIcon(activeSection.sectionNum)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.topSectionCardSub}>
                    {activeSection.phaseName} • 5 CỬA
                  </Text>
                  <Text style={styles.topSectionCardTitle}>
                    {activeSection.title}
                  </Text>
                </View>
              </View>

              <View style={styles.topSectionChangeBtn}>
                <Text style={styles.topSectionChangeBtnText}>ĐỔI PHẦN ▾</Text>
              </View>
            </TouchableOpacity>

            {/* ── Utility Bar: Progress Count & Reset Action ── */}
            <View style={styles.topActionBar}>
              <View style={styles.progressSummaryPill}>
                <Text style={styles.progressSummaryText}>
                  🎯 Tiến độ đã học: <Text style={styles.progressSummaryBold}>{completedSet.size}/125 Bài</Text>
                </Text>
              </View>

              <TouchableOpacity
                style={styles.resetAllBtn}
                onPress={() => setResetConfirmModal(true)}
                activeOpacity={0.8}
              >
                <Text style={styles.resetAllBtnText}>🔄 Reset Toàn Bộ Bài Học</Text>
              </TouchableOpacity>
            </View>

            {/* ── 2. Quick Horizontal Section Switcher Tabs ── */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              style={styles.sectionTabsScroll}
              contentContainerStyle={styles.sectionTabsContent}
            >
              {CFOP_SECTIONS.map((sec) => {
                const isSelected = sec.sectionNum === selectedSectionNum;
                return (
                  <TouchableOpacity
                    key={`sec-tab-${sec.sectionNum}`}
                    style={[
                      styles.sectionTabPill,
                      isSelected && {
                        backgroundColor: sec.accentColor,
                        borderColor: sec.bevelColor,
                        borderBottomColor: sec.bevelColor,
                      }
                    ]}
                    onPress={() => handleSelectSection(sec.sectionNum)}
                    activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 15, marginRight: 6 }}>{getSectionIcon(sec.sectionNum)}</Text>
                    <Text
                      style={[
                        styles.sectionTabPillText,
                        isSelected && styles.sectionTabPillTextActive,
                      ]}
                    >
                      Phần {sec.sectionNum}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* ── 3. Render 5 Cửa Of Active Section ── */}
            {activeSection.units.map((unit, unitIdx) => (
              <View key={`unit-${unit.id}`} style={styles.unitSection}>
                
                {/* Solid Saturated Duolingo Header Banner */}
                <UnitBanner 
                  unit={unit} 
                  onGuidePress={() => {
                    AudioService.playSound('click');
                    setSelectedGuideUnit(unit);
                  }}
                  onSectionClick={() => setSectionModalOpen(true)}
                />

                {/* Subtitle Section Divider */}
                <View style={styles.sectionDivider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>{unit.desc}</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Winding Snake Path */}
                <View style={styles.mapSection}>
                  <MascotSideDecoration unitIndex={unitIdx} />

                  {/* Connecting Line Between Lessons (Duolingo Style) */}
                  <LessonPathLine
                    lessons={unit.lessons}
                    unitIndex={unitIdx}
                    accentColor={unit.accentColor}
                    bevelColor={unit.bevelColor}
                    getDynamicLessonStatus={getDynamicLessonStatus}
                  />

                  {/* Stepping Stone Nodes */}
                  {unit.lessons.map((lesson, idx) => {
                    const dynamicStatus = getDynamicLessonStatus(lesson);
                    const dynamicLesson: CFOPLesson = { ...lesson, status: dynamicStatus };
                    return (
                      <QuestNode
                        key={lesson.id}
                        lesson={dynamicLesson}
                        index={idx}
                        unitIndex={unitIdx}
                        accentColor={unit.accentColor}
                        bevelColor={unit.bevelColor}
                        onPress={() => handleNodeClick(dynamicLesson, unit)}
                      />
                    );
                  })}
                </View>
              </View>
            ))}

            {/* ── Section Transition Footer ── */}
            {(() => {
              const currentSecLessonIds = activeSection.units.flatMap(u => u.lessons.map(l => l.id));
              const currentSecCompletedCount = currentSecLessonIds.filter(id => completedSet.has(id)).length;
              const isSectionCompleted = currentSecCompletedCount === currentSecLessonIds.length;

              return (
                <View style={styles.sectionFooterCard}>
                  <Text style={{ fontSize: 36, marginBottom: 8 }}>{isSectionCompleted ? '🎉' : '🎯'}</Text>
                  <Text style={styles.sectionFooterTitle}>
                    {isSectionCompleted
                      ? (selectedSectionNum < 5 
                          ? `ĐÃ CHINH PHỤC CẢ 5 CỬA CỦA PHẦN ${selectedSectionNum}!` 
                          : 'XUẤT SẮC! BẠN ĐÃ LÀM CHỦ TOÀN BỘ 5 PHẦN CFOP!')
                      : `ĐANG HỌC PHẦN ${selectedSectionNum}: ${activeSection.title}`}
                  </Text>
                  <Text style={styles.sectionFooterDesc}>
                    {isSectionCompleted
                      ? (selectedSectionNum < 5 
                          ? `Sẵn sàng bước tiếp sang Phần ${selectedSectionNum + 1}: ${CFOP_SECTIONS[selectedSectionNum]?.title}?` 
                          : 'Hãy vào phòng Luyện Tập (Gym) hoặc Đồng Hồ Bấm Giờ để thiết lập kỷ lục Sub-20 mới!')
                      : `Bạn đã hoàn thành ${currentSecCompletedCount}/25 bài học của phần này. Hãy kiên trì học từng bài để mở khóa cửa tiếp theo!`}
                  </Text>
                  
                  {isSectionCompleted && selectedSectionNum < 5 && (
                    <TouchableOpacity
                      style={[
                        styles.nextSectionBtn,
                        { backgroundColor: CFOP_SECTIONS[selectedSectionNum]?.accentColor || '#58CC02' }
                      ]}
                      onPress={() => handleSelectSection(selectedSectionNum + 1)}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.nextSectionBtnText}>
                        TIẾP TỤC SANG PHẦN {selectedSectionNum + 1} ➔
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })()}


          </View>

          {/* ── RIGHT COLUMN: Gamified Widgets ── */}
          <View style={styles.sideColumn}>
            
            {/* CFOP 5-Phase Mastery Progress Tracker Widget */}
            <View style={styles.cfopWidget}>
              <View style={styles.widgetHeader}>
                <Text style={styles.widgetTitle}>Tiến Độ CFOP (5 Phần)</Text>
                <View style={styles.cfopBadge}>
                  <Text style={styles.cfopBadgeText}>5 PHẦN • 25 CỬA</Text>
                </View>
              </View>

              <View style={styles.phaseProgressList}>
                {CFOP_SECTIONS.map((sec) => {
                  const isCurrent = sec.sectionNum === selectedSectionNum;
                  const secLessonIds = sec.units.flatMap(u => u.lessons.map(l => l.id));
                  const secCompletedCount = secLessonIds.filter(id => completedSet.has(id)).length;
                  const totalLessons = secLessonIds.length || 25;
                  const percentNum = Math.round((secCompletedCount / totalLessons) * 100);
                  const percentStr = `${percentNum}%`;
                  const completedUnitsCount = sec.units.filter(u => 
                    u.lessons.every(l => completedSet.has(l.id))
                  ).length;
                  const progressStr = `${completedUnitsCount}/5 Cửa (${secCompletedCount}/${totalLessons} Bài)`;

                  return (
                    <TouchableOpacity 
                      key={`widget-sec-${sec.sectionNum}`}
                      style={[
                        styles.phaseProgressRow,
                        isCurrent && styles.phaseProgressRowActive
                      ]}
                      onPress={() => handleSelectSection(sec.sectionNum)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.phaseInfo}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={{ fontSize: 13 }}>{getSectionIcon(sec.sectionNum)}</Text>
                          <Text style={[styles.phaseNameText, isCurrent && { fontWeight: '800', color: sec.accentColor }]}>
                            Phần {sec.sectionNum}: {sec.phaseCode}
                          </Text>
                        </View>
                        <Text style={styles.phaseFractionText}>{progressStr}</Text>
                      </View>
                      <View style={styles.phaseTrackBar}>
                        <View style={[styles.phaseFillBar, { width: percentStr as any, backgroundColor: sec.accentColor }]} />
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Cubi's Advice Widget */}
            <View style={styles.tipWidget}>
              <View style={styles.tipHeader}>
                <Text style={styles.mascotEmoji}>🧩</Text>
                <Text style={styles.tipTitle}>Mẹo Từ Cubi • Phần {activeSection.sectionNum}</Text>
              </View>
              <Text style={styles.tipText}>
                {activeSection.sectionNum === 1 && 'Luôn giải dấu thập ở mặt đáy (White on Bottom) để mở rộng tầm mắt quan sát các cặp F2L ngay tức thì!'}
                {activeSection.sectionNum === 2 && 'Hãy làm chủ cả Right Trigger và Left Trigger để không bao giờ phải quay cả khối Rubik khi đưa cặp F2L vào khe!'}
                {activeSection.sectionNum === 3 && 'Tập xoay metronome đều đặn. Quay chậm nhưng không dừng (Zero Pause) luôn thắng quay giật cục!'}
                {activeSection.sectionNum === 4 && 'Nhận diện OLL trong 0.5s bằng cách nhìn 4 cạnh vàng trước để biết ngay là Dấu chấm, Chữ L hay Thanh ngang!'}
                {activeSection.sectionNum === 5 && 'Luyện T-Perm và H-Perm bằng Fingertricks ngón nhẫn. Chỉ cần 1.2s là bạn đã hoàn tất toàn bộ khối Rubik!'}
              </Text>
            </View>

            {/* Daily Quests Widget */}
            <View style={styles.questsWidget}>
              <View style={styles.widgetHeader}>
                <Text style={styles.widgetTitle}>Nhiệm Vụ Mỗi Ngày</Text>
                <TouchableOpacity onPress={() => router.push('/practice')}>
                  <Text style={styles.widgetLink}>Gym</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.questItem}>
                <View style={styles.questIconBg}>
                  <MI name="bolt" size={24} color="#FFC800" filled />
                </View>
                <View style={styles.questInfo}>
                  <Text style={styles.questTitle}>Kiếm 50 KN hôm nay</Text>
                  <View style={styles.questProgressBar}>
                    <View style={[styles.questProgressFill, { width: '60%' }]} />
                  </View>
                </View>
                <Text style={styles.questProgressText}>30 / 50</Text>
              </View>

              <View style={styles.questItem}>
                <View style={[styles.questIconBg, { backgroundColor: '#F0F9FF' }]}>
                  <MI name="timer" size={24} color="#1CB0F6" filled />
                </View>
                <View style={styles.questInfo}>
                  <Text style={styles.questTitle}>Hoàn thành 3 Cửa học</Text>
                  <View style={styles.questProgressBar}>
                    <View style={[styles.questProgressFill, { width: '66%', backgroundColor: '#1CB0F6' }]} />
                  </View>
                </View>
                <Text style={styles.questProgressText}>2 / 3</Text>
              </View>
            </View>

          </View>
        </View>
      </ScrollView>

      {/* ── Section Drawer / Switcher Modal (5 Phần) ── */}
      {sectionModalOpen && (
        <Modal
          visible={true}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSectionModalOpen(false)}
        >
          <TouchableOpacity 
            style={styles.modalBackdrop} 
            activeOpacity={1} 
            onPress={() => setSectionModalOpen(false)}
          >
            <TouchableOpacity 
              activeOpacity={1} 
              style={styles.sectionDrawerCard}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.sectionDrawerHeader}>
                <View>
                  <Text style={styles.sectionDrawerSub}>LỘ TRÌNH CFOP TOÀN DIỆN</Text>
                  <Text style={styles.sectionDrawerTitle}>Chọn Phần Học (5 Phần)</Text>
                </View>
                <TouchableOpacity 
                  onPress={() => setSectionModalOpen(false)}
                  style={styles.sectionDrawerCloseBtn}
                >
                  <Text style={{ fontSize: 20, color: '#6B7280', fontWeight: 'bold' }}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.sectionDrawerList} showsVerticalScrollIndicator={false}>
                {CFOP_SECTIONS.map((sec) => {
                  const isCurrent = sec.sectionNum === selectedSectionNum;
                  return (
                    <TouchableOpacity
                      key={`drawer-sec-${sec.sectionNum}`}
                      style={[
                        styles.sectionDrawerItem,
                        isCurrent && { borderColor: sec.accentColor, backgroundColor: sec.bgColor }
                      ]}
                      onPress={() => handleSelectSection(sec.sectionNum)}
                      activeOpacity={0.85}
                    >
                      <View style={[styles.sectionDrawerItemIcon, { backgroundColor: sec.accentColor }]}>
                        <Text style={{ fontSize: 26 }}>{getSectionIcon(sec.sectionNum)}</Text>
                      </View>
                      
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Text style={[styles.sectionDrawerItemTag, { color: sec.accentColor }]}>
                            {sec.phaseName}
                          </Text>
                          <View style={[styles.sectionDrawerCuaBadge, { backgroundColor: sec.accentColor }]}>
                            <Text style={styles.sectionDrawerCuaBadgeText}>5 CỬA</Text>
                          </View>
                        </View>
                        
                        <Text style={styles.sectionDrawerItemTitle}>{sec.title}</Text>
                        <Text style={styles.sectionDrawerItemDesc} numberOfLines={2}>
                          {sec.desc}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}

      {/* ── Duolingo Interactive Node Popup Bubble Modal ── */}
      {activePopupLesson && (
        <Modal
          visible={true}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setActivePopupLesson(null)}
        >
          <TouchableOpacity 
            style={styles.modalBackdrop} 
            activeOpacity={1} 
            onPress={() => setActivePopupLesson(null)}
          >
            <TouchableOpacity 
              activeOpacity={1} 
              style={styles.nodePopupCard}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={[styles.nodePopupHeader, { backgroundColor: activePopupLesson.unit.accentColor }]}>
                <View>
                  <Text style={styles.nodePopupUnitTag}>
                    PHẦN {activePopupLesson.unit.sectionNum}, CỬA {activePopupLesson.unit.unitNum} • BÀI {activePopupLesson.lesson.lessonNum}
                  </Text>
                  <Text style={styles.nodePopupTitle}>
                    {activePopupLesson.lesson.title}
                  </Text>
                </View>
                <TouchableOpacity 
                  onPress={() => setActivePopupLesson(null)}
                  style={styles.nodePopupCloseBtn}
                >
                  <Text style={{ fontSize: 18, color: '#FFFFFF', fontWeight: 'bold' }}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.nodePopupBody}>
                <Text style={styles.nodePopupSubtitle}>
                  {activePopupLesson.lesson.subtitle}
                </Text>
                <View style={styles.nodePopupMetaRow}>
                  <View style={styles.xpRewardPill}>
                    <Text style={{ fontSize: 16 }}>⚡</Text>
                    <Text style={styles.xpRewardPillText}>+{activePopupLesson.lesson.xpReward} KN Thưởng</Text>
                  </View>
                  <View style={styles.cubeBadge}>
                    <Text style={{ fontSize: 14 }}>🧊 3D Rubik</Text>
                  </View>
                </View>

                {/* Big 3D Duolingo Action Button */}
                <TouchableOpacity
                  style={[
                    styles.nodePopupActionBtn,
                    activePopupLesson.lesson.status === 'locked' && styles.nodePopupActionBtnDisabled,
                    activePopupLesson.lesson.status === 'completed' && styles.nodePopupActionBtnCompleted,
                  ]}
                  disabled={activePopupLesson.lesson.status === 'locked'}
                  onPress={() => {
                    const id = activePopupLesson.lesson.id;
                    setActivePopupLesson(null);
                    router.push(`/lesson/${id}`);
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.nodePopupActionBtnText}>
                    {activePopupLesson.lesson.status === 'completed'
                      ? 'LUYỆN TẬP LẠI (+15 KN)'
                      : activePopupLesson.lesson.status === 'locked'
                      ? 'BÀI HỌC CHƯA MỞ KHÓA'
                      : `BẮT ĐẦU (+${activePopupLesson.lesson.xpReward} KN)`}
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}

      {/* ── Guide Modal ── */}
      {selectedGuideUnit && (
        <Modal
          visible={true}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSelectedGuideUnit(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.guideModalCard}>
              <View style={[styles.guideHeader, { backgroundColor: selectedGuideUnit.accentColor }]}>
                <View>
                  <Text style={styles.guideSubTitle}>
                    PHẦN {selectedGuideUnit.sectionNum}, CỬA {selectedGuideUnit.unitNum}
                  </Text>
                  <Text style={styles.guideMainTitle}>
                    {selectedGuideUnit.title}
                  </Text>
                </View>
                <TouchableOpacity 
                  onPress={() => setSelectedGuideUnit(null)} 
                  style={styles.guideCloseBtn}
                >
                  <Text style={{ fontSize: 20, color: '#FFFFFF' }}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.guideBody}>
                <Text style={styles.guideSummary}>{selectedGuideUnit.guide.summary}</Text>

                <Text style={styles.guideSectionHeading}>💡 Bí Quyết Trọng Tâm</Text>
                {selectedGuideUnit.guide.keyTips.map((tip, idx) => (
                  <View key={idx} style={styles.guideTipItem}>
                    <Text style={{ fontSize: 16, marginRight: 8 }}>✨</Text>
                    <Text style={styles.guideTipText}>{tip}</Text>
                  </View>
                ))}

                <Text style={styles.guideSectionHeading}>⚡ Công Thức Cốt Lõi</Text>
                {selectedGuideUnit.guide.coreFormulas.map((f, idx) => (
                  <View key={idx} style={styles.formulaCard}>
                    <Text style={styles.formulaName}>{f.name}</Text>
                    <View style={styles.formulaBadge}>
                      <Text style={styles.formulaText}>{f.formula}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <View style={styles.guideFooter}>
                <TouchableOpacity 
                  style={[styles.gotItBtn, { backgroundColor: selectedGuideUnit.accentColor }]}
                  onPress={() => setSelectedGuideUnit(null)}
                >
                  <Text style={styles.gotItBtnText}>ĐÃ HIỂU • BẮT ĐẦU HỌC</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ── Chest Reward Modal ── */}
      {chestModal && (
        <Modal
          visible={true}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setChestModal(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.chestModalCard}>
              <Image 
                source={CHEST_IMG} 
                style={{ width: 120, height: 120, marginBottom: 12 }} 
                resizeMode="contain" 
              />
              <Text style={styles.chestTitle}>RƯƠNG BÁU HOÀN THÀNH!</Text>
              <Text style={styles.chestDesc}>
                Xuất sắc! Bạn đã mở khóa toàn bộ cột mốc của {chestModal.unit.title}!
              </Text>
              <View style={styles.chestRewardBox}>
                <Text style={styles.chestRewardItem}>💎 +50 Gems</Text>
                <Text style={styles.chestRewardItem}>⚡ +50 KN</Text>
              </View>
              <TouchableOpacity 
                style={styles.claimBtn}
                onPress={() => setChestModal(null)}
              >
                <Text style={styles.claimBtnText}>NHẬN PHẦN THƯỞNG</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* ── Reset Confirmation Modal ── */}
      {resetConfirmModal && (
        <Modal
          visible={true}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setResetConfirmModal(false)}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setResetConfirmModal(false)}
          >
            <TouchableOpacity
              activeOpacity={1}
              style={styles.resetModalCard}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.resetModalIconCircle}>
                <Text style={{ fontSize: 36 }}>⚠️</Text>
              </View>
              <Text style={styles.resetModalTitle}>
                Đặt Lại Toàn Bộ Tiến Độ?
              </Text>
              <Text style={styles.resetModalDesc}>
                Toàn bộ các bài học đã hoàn thành sẽ được làm mới về 0%. Bạn sẽ bắt đầu lại hành trình học từ Phần 1, Cửa 1 • Bài 1 (Nhận diện 6 mặt khối).
              </Text>
              <View style={styles.resetModalBtnRow}>
                <TouchableOpacity
                  style={styles.resetModalCancelBtn}
                  onPress={() => setResetConfirmModal(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.resetModalCancelBtnText}>HỦY BỎ</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.resetModalConfirmBtn}
                  onPress={handleResetAllProgress}
                  activeOpacity={0.85}
                >
                  <Text style={styles.resetModalConfirmBtnText}>XÁC NHẬN RESET</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      )}

    </SharedLayout>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.duo.bg },
  content: {
    paddingBottom: 80,
    backgroundColor: Colors.duo.bg,
    ...(Platform.OS === 'web' ? { width: '100%' as any } : {}),
  },
  layout: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xl,
    paddingHorizontal: Spacing.md,
    maxWidth: Layout.maxContentWidth,
    ...(Platform.OS === 'web' ? { marginHorizontal: 'auto' as any } : {}),
  },
  
  // ── Columns ──
  mainColumn: {
    flex: 2,
    maxWidth: 580,
    alignItems: 'center',
    width: '100%' as any,
  },
  sideColumn: {
    flex: 1,
    maxWidth: 360,
    gap: Spacing.lg,
    paddingTop: Spacing.md,
    ...(Platform.OS === 'web' ? {
      position: 'sticky' as any,
      top: Layout.headerHeight + Spacing.lg,
    } : {}),
  },

  // ── 1. Top Section Selector Banner ──
  topSectionCard: {
    width: '100%' as any,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 5,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 6px 20px rgba(0,0,0,0.3)' as any,
      cursor: 'pointer' as any,
    } : {}),
  },
  topSectionCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  topSectionIconBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topSectionCardSub: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  topSectionCardTitle: {
    fontFamily: 'Rubik',
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  topSectionChangeBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.25)',
  },
  topSectionChangeBtnText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // ── Top Utility & Reset Progress Bar ──
  topActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%' as any,
    paddingHorizontal: 4,
    paddingVertical: 10,
    marginBottom: 10,
    flexWrap: 'wrap',
    gap: 10,
  },
  progressSummaryPill: {
    backgroundColor: Colors.duo.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
  },
  progressSummaryText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '700',
    color: Colors.duo.textMuted,
  },
  progressSummaryBold: {
    fontWeight: '900',
    color: Colors.duo.green,
  },
  resetAllBtn: {
    backgroundColor: 'rgba(255, 75, 75, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 75, 75, 0.4)',
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.redDark,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  resetAllBtnText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.red,
    letterSpacing: 0.3,
  },

  // ── Section Tabs ──
  sectionTabsScroll: {
    width: '100%' as any,
    marginBottom: 20,
  },
  sectionTabsContent: {
    gap: 8,
    paddingVertical: 4,
  },
  sectionTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: Colors.duo.card,
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  sectionTabPillText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },
  sectionTabPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  // ── Unit Section ──
  unitSection: {
    marginBottom: 44,
    width: '100%' as any,
    alignItems: 'center',
  },

  // ── Real Duolingo Unit Banner ──
  unitBanner: {
    width: '100%' as any,
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 5,
    marginBottom: 16,
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 6px 16px rgba(0,0,0,0.25)' as any,
    } : {}),
  },
  unitBannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unitBannerLeft: {
    flex: 1,
    paddingRight: 16,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  unitSectionTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  unitSectionTag: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  unitSectionChangeBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  unitSectionChangeText: {
    fontFamily: 'Rubik',
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  unitMainTitle: {
    fontFamily: 'Rubik',
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  unitGuideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0, 0, 0, 0.25)',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  unitGuideText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // ── Divider ──
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%' as any,
    marginVertical: 14,
    paddingHorizontal: 10,
  },
  dividerLine: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.duo.border,
  },
  dividerText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '700',
    color: Colors.duo.textMuted,
    paddingHorizontal: 16,
    textAlign: 'center',
  },

  // ── Map Section ──
  mapSection: {
    width: '100%' as any,
    alignItems: 'center',
    position: 'relative',
    paddingVertical: 20,
    gap: 22,
  },
  pathLineContainer: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: -150,
    width: 300,
    height: 484,
    zIndex: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  },

  // ── Stepping Stone Nodes ──
  nodeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    position: 'relative',
  },
  activeFloatingLabel: {
    position: 'absolute',
    top: -46,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 8,
  },
  activeFloatingText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  activeFloatingCaret: {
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
    borderTopColor: '#FFFFFF',
  },
  nodeBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 6,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  nodeBtnActive: {
    transform: [{ scale: 1.08 }],
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  nodeChestPlatform: {
    width: 76,
    height: 76,
    borderRadius: 38,
  },
  nodeLocked: {
    backgroundColor: Colors.duo.lockedNode,
    borderBottomColor: Colors.duo.lockedBorder,
  },
  nodeCrescentShine: {
    position: 'absolute',
    top: 6,
    left: 12,
    right: 12,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  chestImage: {
    width: 48,
    height: 48,
  },

  // ── Mascot Vignette ──
  mascotContainer: {
    position: 'absolute',
    zIndex: 1,
    alignItems: 'center',
  },
  mascotGroundShadow: {
    width: 80,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(0,0,0,0.25)',
    marginTop: -4,
  },

  // ── Section Transition Footer ──
  sectionFooterCard: {
    width: '100%' as any,
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 24,
    alignItems: 'center',
    marginVertical: 20,
  },
  sectionFooterTitle: {
    fontFamily: 'Rubik',
    fontSize: 18,
    fontWeight: '800',
    color: Colors.duo.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionFooterDesc: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    color: Colors.duo.textMuted,
    textAlign: 'center',
    maxWidth: 420,
    marginBottom: 18,
    lineHeight: 20,
  },
  nextSectionBtn: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 16,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.25)',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  nextSectionBtnText: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // ── Modals ──
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sectionDrawerCard: {
    backgroundColor: '#1A2930',
    borderRadius: 24,
    width: '90%',
    maxWidth: 580,
    maxHeight: '85%',
    padding: 22,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
  },
  sectionDrawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.duo.border,
    paddingBottom: 14,
    marginBottom: 14,
  },
  sectionDrawerSub: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.green,
    letterSpacing: 0.8,
  },
  sectionDrawerTitle: {
    fontFamily: 'Rubik',
    fontSize: 20,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  sectionDrawerCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionDrawerList: {
    maxHeight: 460,
  },
  sectionDrawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    marginBottom: 10,
    backgroundColor: '#141F25',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  sectionDrawerItemIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionDrawerItemTag: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  sectionDrawerCuaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  sectionDrawerCuaBadgeText: {
    fontFamily: 'Rubik',
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sectionDrawerItemTitle: {
    fontFamily: 'Rubik',
    fontSize: 16,
    fontWeight: '800',
    color: Colors.duo.text,
    marginTop: 2,
  },
  sectionDrawerItemDesc: {
    fontFamily: 'Nunito Sans',
    fontSize: 12,
    color: Colors.duo.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },

  // ── Node Popup Modal ──
  nodePopupCard: {
    backgroundColor: '#1A2930',
    borderRadius: 24,
    width: '100%',
    maxWidth: 420,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
  },
  nodePopupHeader: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nodePopupUnitTag: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.6,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  nodePopupTitle: {
    fontFamily: 'Rubik',
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  nodePopupCloseBtn: {
    padding: 4,
  },
  nodePopupBody: {
    padding: 20,
  },
  nodePopupSubtitle: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    color: Colors.duo.textMuted,
    lineHeight: 20,
    marginBottom: 16,
  },
  nodePopupMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  xpRewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 200, 0, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.duo.gold,
  },
  xpRewardPillText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.gold,
  },
  cubeBadge: {
    backgroundColor: 'rgba(28, 176, 246, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.duo.blue,
  },
  nodePopupActionBtn: {
    backgroundColor: Colors.duo.green,
    paddingVertical: 14,
    borderRadius: 16,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  nodePopupActionBtnCompleted: {
    backgroundColor: Colors.duo.blue,
    borderBottomColor: Colors.duo.blueDark,
  },
  nodePopupActionBtnDisabled: {
    backgroundColor: Colors.duo.lockedNode,
    borderBottomColor: Colors.duo.lockedBorder,
    ...(Platform.OS === 'web' ? { cursor: 'not-allowed' as any } : {}),
  },
  nodePopupActionBtnText: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  // ── Guide Modal ──
  guideModalCard: {
    backgroundColor: '#1A2930',
    borderRadius: 24,
    width: '100%',
    maxWidth: 580,
    maxHeight: '85%',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
  },
  guideHeader: {
    paddingHorizontal: 22,
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  guideSubTitle: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  guideMainTitle: {
    fontFamily: 'Rubik',
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  guideCloseBtn: {
    padding: 6,
  },
  guideBody: {
    padding: 22,
  },
  guideSummary: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    color: Colors.duo.text,
    lineHeight: 22,
    marginBottom: 16,
  },
  guideSectionHeading: {
    fontFamily: 'Rubik',
    fontSize: 15,
    fontWeight: '800',
    color: Colors.duo.purpleLight,
    marginTop: 14,
    marginBottom: 10,
  },
  guideTipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#141F25',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.duo.green,
  },
  guideTipText: {
    fontFamily: 'Nunito Sans',
    fontSize: 13,
    color: Colors.duo.text,
    flex: 1,
    lineHeight: 18,
  },
  formulaCard: {
    backgroundColor: '#10191E',
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.duo.border,
  },
  formulaName: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '700',
    color: Colors.duo.text,
  },
  formulaBadge: {
    backgroundColor: '#1A2930',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.duo.border,
  },
  formulaText: {
    fontFamily: 'monospace',
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.gold,
  },
  guideFooter: {
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: Colors.duo.border,
  },
  gotItBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gotItBtnText: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },

  // ── Chest Modal ──
  chestModalCard: {
    backgroundColor: '#1A2930',
    borderRadius: 24,
    width: '100%',
    maxWidth: 400,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
  },
  chestTitle: {
    fontFamily: 'Rubik',
    fontSize: 20,
    fontWeight: '800',
    color: Colors.duo.text,
    marginBottom: 8,
  },
  chestDesc: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    color: Colors.duo.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  chestRewardBox: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: 'rgba(255, 200, 0, 0.15)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.duo.gold,
    marginBottom: 20,
  },
  chestRewardItem: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.gold,
  },
  claimBtn: {
    backgroundColor: Colors.duo.green,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.greenDark,
    width: '100%' as any,
    alignItems: 'center',
  },
  claimBtnText: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  // ── Reset Modal ──
  resetModalCard: {
    backgroundColor: '#1A2930',
    borderRadius: 24,
    width: '100%',
    maxWidth: 400,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
  },
  resetModalIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 75, 75, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  resetModalTitle: {
    fontFamily: 'Rubik',
    fontSize: 18,
    fontWeight: '800',
    color: Colors.duo.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  resetModalDesc: {
    fontFamily: 'Nunito Sans',
    fontSize: 13,
    color: Colors.duo.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  resetModalBtnRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  resetModalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    alignItems: 'center',
  },
  resetModalCancelBtnText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },
  resetModalConfirmBtn: {
    flex: 1,
    backgroundColor: Colors.duo.red,
    paddingVertical: 12,
    borderRadius: 12,
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.redDark,
    alignItems: 'center',
  },
  resetModalConfirmBtnText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // ── Side Column Widgets ──
  cfopWidget: {
    backgroundColor: Colors.duo.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
  },
  widgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  widgetTitle: {
    fontFamily: 'Rubik',
    fontSize: 15,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  widgetLink: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.blue,
  },
  cfopBadge: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  cfopBadgeText: {
    fontFamily: 'Rubik',
    fontSize: 10,
    fontWeight: '800',
    color: Colors.duo.textMuted,
    letterSpacing: 0.5,
  },
  phaseProgressList: {
    gap: 10,
  },
  phaseProgressRow: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  phaseProgressRowActive: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: Colors.duo.border,
  },
  phaseInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  phaseNameText: {
    fontFamily: 'Nunito Sans',
    fontSize: 13,
    fontWeight: '700',
    color: Colors.duo.text,
  },
  phaseFractionText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },
  phaseTrackBar: {
    height: 8,
    backgroundColor: '#25343E',
    borderRadius: 4,
    overflow: 'hidden',
  },
  phaseFillBar: {
    height: '100%' as any,
    borderRadius: 4,
  },

  // ── Tip Widget ──
  tipWidget: {
    backgroundColor: '#172733',
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: '#243F54',
    borderBottomWidth: 4,
    borderBottomColor: '#1A2D3C',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  mascotEmoji: {
    fontSize: 22,
  },
  tipTitle: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.blue,
  },
  tipText: {
    fontFamily: 'Nunito Sans',
    fontSize: 13,
    color: Colors.duo.text,
    lineHeight: 18,
  },

  // ── Quests Widget ──
  questsWidget: {
    backgroundColor: Colors.duo.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
  },
  questItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  questIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 200, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questInfo: {
    flex: 1,
  },
  questTitle: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.text,
    marginBottom: 4,
  },
  questProgressBar: {
    height: 8,
    backgroundColor: '#25343E',
    borderRadius: 4,
    overflow: 'hidden',
  },
  questProgressFill: {
    height: '100%' as any,
    backgroundColor: Colors.duo.gold,
    borderRadius: 4,
  },
  questProgressText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },
});
