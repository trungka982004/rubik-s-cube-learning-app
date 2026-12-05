import * as React from 'react';
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors, Spacing, Radius } from '../../constants/designTokens';
import { RubiksCube3DAdvanced } from '../../components/RubiksCube3DAdvanced';
import useGameStore from '../../store/gameStore';
import AudioService from '../../utils/AudioUtils';
import { getCFOPLessonById, CFOPLesson, CFOP_SECTIONS } from '../../data/cfopCurriculum';
import { getCubeSituation, CubeSituation } from '../../utils/cubeSituations';

function getDynamicFaceInfo(situation: CubeSituation): Record<
  string,
  { name: string; short: string; colorName: string; color: string; border: string; glow: string }
> {
  const isYellowTop =
    situation.key.startsWith('daisy') ||
    situation.key.startsWith('oll') ||
    situation.key.startsWith('pll');

  return {
    U: isYellowTop
      ? {
          name: 'Mặt Trên (Up)',
          short: 'Trên',
          colorName: 'Vàng',
          color: '#FACC15',
          border: '#FDE047',
          glow: 'rgba(250, 204, 21, 0.22)',
        }
      : {
          name: 'Mặt Trên (Up)',
          short: 'Trên',
          colorName: 'Trắng',
          color: '#F8FAFC',
          border: '#FFFFFF',
          glow: 'rgba(255, 255, 255, 0.2)',
        },
    D: isYellowTop
      ? {
          name: 'Mặt Đáy (Down)',
          short: 'Đáy',
          colorName: 'Trắng',
          color: '#F8FAFC',
          border: '#FFFFFF',
          glow: 'rgba(255, 255, 255, 0.2)',
        }
      : {
          name: 'Mặt Đáy (Down)',
          short: 'Đáy',
          colorName: 'Vàng',
          color: '#FACC15',
          border: '#FDE047',
          glow: 'rgba(250, 204, 21, 0.22)',
        },
    F: {
      name: 'Mặt Trước (Front)',
      short: 'Trước',
      colorName: 'Xanh Lá',
      color: '#16A34A',
      border: '#22C55E',
      glow: 'rgba(34, 197, 94, 0.22)',
    },
    B: {
      name: 'Mặt Sau (Back)',
      short: 'Sau',
      colorName: 'Xanh Dương',
      color: '#2563EB',
      border: '#3B82F6',
      glow: 'rgba(59, 130, 246, 0.22)',
    },
    R: {
      name: 'Mặt Phải (Right)',
      short: 'Phải',
      colorName: 'Đỏ',
      color: '#DC2626',
      border: '#EF4444',
      glow: 'rgba(239, 68, 68, 0.22)',
    },
    L: {
      name: 'Mặt Trái (Left)',
      short: 'Trái',
      colorName: 'Cam',
      color: '#EA580C',
      border: '#F97316',
      glow: 'rgba(249, 115, 22, 0.22)',
    },
  };
}

function detectTargetFace(lesson: CFOPLesson): string {
  if (!lesson) return 'D';
  const fullText = `${lesson.question || ''} ${lesson.title || ''} ${lesson.subtitle || ''} ${
    lesson.explanation || ''
  }`.toLowerCase();

  // 1. Quoted face letter e.g. "R", 'R', “R”
  const matchQuoted = (lesson.question || '').match(/["'“]([RLUDFB])["'”]/i);
  if (matchQuoted) {
    return matchQuoted[1].toUpperCase();
  }

  // 2. Phrase like "chữ cái R", "mặt R", "kí hiệu R"
  const matchPhrase = (lesson.question + ' ' + (lesson.title || '')).match(
    /\b(?:chữ cái|mặt|kí hiệu|ký hiệu)\s+([RLUDFB])\b/i
  );
  if (matchPhrase) {
    return matchPhrase[1].toUpperCase();
  }

  // 3. Notation (e.g. "U'", "F2", "R U R' U'")
  const notation = lesson.notation || '';
  if (notation) {
    const matchNotation = notation.trim().match(/^([RLUDFB])/i);
    if (matchNotation) {
      return matchNotation[1].toUpperCase();
    }
  }

  // 4. Daisy / Yellow center keywords -> D
  if (
    fullText.includes('vàng') ||
    fullText.includes('yellow') ||
    fullText.includes('hoa cúc') ||
    fullText.includes('daisy') ||
    fullText.includes('mặt đáy') ||
    fullText.includes('tầng đáy')
  ) {
    return 'D';
  }

  // 5. White / Top keywords -> U
  if (
    fullText.includes('trắng') ||
    fullText.includes('white') ||
    fullText.includes('mặt trên') ||
    fullText.includes('tầng trên')
  ) {
    return 'U';
  }

  // 6. Other face colors
  if (fullText.includes('mặt phải') || fullText.includes('đỏ') || fullText.includes('red')) return 'R';
  if (fullText.includes('mặt trái') || fullText.includes('cam') || fullText.includes('orange')) return 'L';
  if (fullText.includes('mặt trước') || fullText.includes('xanh lá') || fullText.includes('green')) return 'F';
  if (fullText.includes('mặt sau') || fullText.includes('xanh dương') || fullText.includes('blue')) return 'B';

  return 'D';
}

function getLessonMeta(lessonId: string) {
  for (const section of CFOP_SECTIONS) {
    for (const unit of section.units) {
      const idx = unit.lessons.findIndex((l: CFOPLesson) => l.id === lessonId);
      if (idx !== -1) {
        return {
          sectionTitle: section.title,
          unitTitle: unit.title,
          unitSummary: unit.desc || unit.guide?.summary || '',
          totalInUnit: unit.lessons.length,
          lessonIndex: idx + 1,
        };
      }
    }
  }
  return null;
}

function getNextLesson(currentId: string): CFOPLesson | null {
  const allLessons: CFOPLesson[] = [];
  for (const section of CFOP_SECTIONS) {
    for (const unit of section.units) {
      for (const lesson of unit.lessons) {
        allLessons.push(lesson);
      }
    }
  }
  const currentIndex = allLessons.findIndex((l: CFOPLesson) => l.id === currentId);
  if (currentIndex >= 0 && currentIndex + 1 < allLessons.length) {
    return allLessons[currentIndex + 1];
  }
  return null;
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams();
  const lessonId = (id as string) || '1-2-1';

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [resultState, setResultState] = useState<'none' | 'success' | 'failure' | 'no_hearts'>('none');
  const [isPressingCheck, setIsPressingCheck] = useState(false);
  const [isPressingSkip, setIsPressingSkip] = useState(false);
  const [activeHighlightFace, setActiveHighlightFace] = useState<string>('D');

  const { hearts, decrementHearts, setHearts, addXP, addLessonProgress } = useGameStore();

  const lesson: CFOPLesson = getCFOPLessonById(lessonId) || {
    id: lessonId,
    sectionNum: 1,
    unitNum: 2,
    lessonNum: 1,
    title: 'Khái Niệm Hoa Cúc',
    subtitle: 'Tập hợp 4 cạnh trắng quanh tâm vàng',
    status: 'active',
    question: 'Khi tạo hình Hoa Cúc (Daisy), 4 viên cạnh trắng sẽ nằm quanh viên tâm màu nào?',
    options: ['Tâm Vàng (Yellow)', 'Tâm Trắng (White)', 'Tâm Xanh Lá (Green)', 'Tâm Đỏ (Red)'],
    correctAnswer: 0,
    explanation: 'Hoa cúc được tạo bởi tâm vàng ở giữa và 4 viên cạnh trắng bao quanh.',
    xpReward: 25,
  };

  const meta = getLessonMeta(lesson.id);
  const nextLesson = getNextLesson(lesson.id);
  const situation = getCubeSituation(lesson.id);
  const faceInfo = getDynamicFaceInfo(situation);

  // When lesson changes, reset states and detect target face
  useEffect(() => {
    setSelectedAnswer(null);
    setResultState('none');
    const target = situation.highlightFace || detectTargetFace(lesson);
    setActiveHighlightFace(target);
  }, [lesson.id, lesson.question]);

  const handleCheck = () => {
    if (selectedAnswer === null || resultState !== 'none') return;

    const isCorrect = selectedAnswer === lesson.correctAnswer;

    if (isCorrect) {
      AudioService.playSound('success');
      addXP(lesson.xpReward);
      addLessonProgress({
        lessonId: lesson.id,
        completed: true,
        score: 100,
        attempts: 1,
        timeSpent: 20,
        completedAt: new Date().toISOString(),
      });
      setResultState('success');
    } else {
      AudioService.playSound('failure');
      decrementHearts();
      if (hearts - 1 <= 0) {
        setResultState('no_hearts');
      } else {
        setResultState('failure');
      }
    }
  };

  const handleSafeBack = () => {
    AudioService.playSound('click');
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/learn');
    }
  };

  const handleContinue = () => {
    AudioService.playSound('click');
    if (resultState === 'success' || resultState === 'no_hearts') {
      // Finish lesson and return to Learn page
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/learn');
      }
    } else {
      // Retry failure
      setResultState('none');
      setSelectedAnswer(null);
    }
  };

  const handleRefillHearts = () => {
    AudioService.playSound('success');
    setHearts(5);
    setResultState('none');
    setSelectedAnswer(null);
  };

  // Keyboard support on Web (1, 2, 3, 4, Enter, Escape)
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSafeBack();
        return;
      }

      if (e.key === 'Enter') {
        if (resultState !== 'none') {
          handleContinue();
        } else if (selectedAnswer !== null) {
          handleCheck();
        }
        return;
      }

      if (resultState === 'none') {
        if (['1', 'a', 'A'].includes(e.key) && lesson.options.length > 0) {
          AudioService.playSound('click');
          setSelectedAnswer(0);
        } else if (['2', 'b', 'B'].includes(e.key) && lesson.options.length > 1) {
          AudioService.playSound('click');
          setSelectedAnswer(1);
        } else if (['3', 'c', 'C'].includes(e.key) && lesson.options.length > 2) {
          AudioService.playSound('click');
          setSelectedAnswer(2);
        } else if (['4', 'd', 'D'].includes(e.key) && lesson.options.length > 3) {
          AudioService.playSound('click');
          setSelectedAnswer(3);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedAnswer, resultState, hearts, nextLesson]);

  const totalLessons = meta?.totalInUnit || 5;
  const currentLessonIndex = meta?.lessonIndex || lesson.lessonNum || 1;
  const progressPercent = Math.min(100, Math.max(15, (currentLessonIndex / totalLessons) * 100));

  return (
    <SafeAreaView style={styles.root}>
      {/* ── Top Bar: Tactile Close, Candy Progress, Hearts & XP ── */}
      <View style={styles.topBarWrapper}>
        <View style={styles.topBarContent}>
          <TouchableOpacity
            onPress={handleSafeBack}
            style={styles.closeBtn}
            activeOpacity={0.8}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>

          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]}>
              <View style={styles.progressBarHighlight} />
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.heartsBadge}>
              <Text style={styles.heartIcon}>❤️</Text>
              <Text style={styles.heartsCount}>{hearts}</Text>
            </View>
            <View style={styles.xpBadge}>
              <Text style={styles.xpIcon}>⚡</Text>
              <Text style={styles.xpCount}>+{lesson.xpReward}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* ── Scrollable Body Area ── */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainContainer}>
          {/* Header Metadata Pill */}
          <View style={styles.badgeRow}>
            <View style={styles.unitBadge}>
              <Text style={styles.unitBadgeDot}>●</Text>
              <Text style={styles.unitBadgeText}>
                PHẦN {lesson.sectionNum || 1} • CỬA {lesson.unitNum}:{' '}
                {meta?.unitTitle ? meta.unitTitle.toUpperCase() : 'HOA CÚC & CROSS'} • BÀI{' '}
                {currentLessonIndex}/{totalLessons}
              </Text>
            </View>
          </View>

          {/* Question Title */}
          <Text style={styles.questionTitle}>{lesson.question}</Text>

          {/* Mascot / Cubi Assistant Prompt Bubble */}
          <View style={styles.mascotSpeechRow}>
            <View style={styles.mascotAvatar}>
              <Text style={styles.mascotAvatarEmoji}>🧊</Text>
              <View style={styles.mascotOnlineBadge} />
            </View>
            <View style={styles.speechBubble}>
              <View style={styles.speechBubbleArrow} />
              <Text style={styles.speechBubbleText}>
                {lesson.subtitle
                  ? `${lesson.subtitle} • Hãy xoay khối 3D để kiểm tra!`
                  : 'Quan sát các mặt của khối Rubik 3D bên dưới để chọn câu trả lời đúng nhất!'}
              </Text>
            </View>
          </View>

          {/* Notation Keycap Badge (if lesson has notation) */}
          {lesson.notation && (
            <View style={styles.notationRow}>
              <View style={styles.keycap}>
                <Text style={styles.keycapText}>{lesson.notation}</Text>
              </View>
              <Text style={styles.keycapLabel}>Ký hiệu xoay thuật toán Rubik</Text>
            </View>
          )}

          {/* ── Holographic 3D Rubik's Cube Showcase Arena ── */}
          <View style={styles.cubeStage}>
            {/* Situation Synchronized Header */}
            <View style={styles.situationHeader}>
              <View style={styles.situationPill}>
                <Text style={styles.situationPillIcon}>
                  {situation.key.startsWith('daisy') ? '🌸' : situation.key.startsWith('white_cross') ? '✝️' : '🧊'}
                </Text>
                <Text style={styles.situationPillTitle}>{situation.title.toUpperCase()}</Text>
              </View>
              <Text style={styles.situationDesc}>{situation.description}</Text>
            </View>

            {/* Glowing Face Dynamic Backdrop */}
            <View
              style={[
                styles.cubeGlowBackdrop,
                {
                  backgroundColor: faceInfo[activeHighlightFace]?.glow || 'rgba(250, 204, 21, 0.15)',
                },
              ]}
            />

            {/* Glowing Spotlight Target Banner */}
            <View style={styles.highlightBadgeBar}>
              <View
                style={[
                  styles.highlightPill,
                  { borderColor: faceInfo[activeHighlightFace]?.border || '#FDE047' },
                ]}
              >
                <View
                  style={[
                    styles.highlightDot,
                    { backgroundColor: faceInfo[activeHighlightFace]?.color || '#FACC15' },
                  ]}
                />
                <Text style={styles.highlightBadgeText}>
                  MẶT TRỌNG TÂM:{' '}
                  <Text style={[styles.highlightBadgeLetter, { color: faceInfo[activeHighlightFace]?.color }]}>
                    MẶT {activeHighlightFace}
                  </Text>{' '}
                  ({faceInfo[activeHighlightFace]?.name} • Màu {faceInfo[activeHighlightFace]?.colorName})
                </Text>
              </View>
            </View>

            {/* 3D Interactive Rubik's Cube Canvas - Synchronized with Situation */}
            <View style={styles.canvasContainer}>
              <RubiksCube3DAdvanced
                size={240}
                interactive={true}
                autoRotateInitial={false}
                bareMode={true}
                canvasBgColor="transparent"
                highlightFace={activeHighlightFace}
                lessonId={lesson.id}
              />
            </View>

            {/* Interactive Face Switcher Pills */}
            <View style={styles.facePickerContainer}>
              <Text style={styles.facePickerTitle}>CHỌN MẶT ĐỂ ĐỔI GÓC NHÌN 3D:</Text>
              <View style={styles.facePickerRow}>
                {(['U', 'D', 'F', 'B', 'R', 'L'] as const).map((face) => {
                  const isSelected = activeHighlightFace === face;
                  const info = faceInfo[face];
                  return (
                    <TouchableOpacity
                      key={face}
                      style={[
                        styles.facePickerBtn,
                        isSelected && [
                          styles.facePickerBtnActive,
                          { borderColor: info.border, backgroundColor: info.glow },
                        ],
                      ]}
                      onPress={() => {
                        AudioService.playSound('click');
                        setActiveHighlightFace(face);
                      }}
                      activeOpacity={0.75}
                    >
                      <View style={[styles.facePickerDot, { backgroundColor: info.color }]} />
                      <Text style={[styles.facePickerText, isSelected && styles.facePickerTextActive]}>
                        {face}{' '}
                        <Text style={[styles.facePickerSub, isSelected && { color: '#FFFFFF' }]}>
                          ({info.short})
                        </Text>
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.cubeInteractiveHint}>
              <Text style={styles.cubeInteractiveHintText}>
                {situation.interactiveTip || '👆 Kéo chuột / vuốt để xoay 360° tự do • Bấm nút mặt trên để nhìn trực diện'}
              </Text>
            </View>
          </View>

          {/* ── Duolingo Tactile 3D Option Cards ── */}
          <View style={styles.optionsList}>
            {lesson.options.map((optText: string, index: number) => {
              const isSelected = selectedAnswer === index;
              const isAnswerRevealed = resultState !== 'none';
              const isCorrectAnswer = index === lesson.correctAnswer;
              const isWrongSelection = isSelected && !isCorrectAnswer && isAnswerRevealed;

              let cardStyle: any = styles.optionCard;
              let keyBoxStyle: any = styles.keyBox;
              let keyTextStyle: any = styles.keyText;
              let optTextStyle: any = styles.optionText;

              if (isAnswerRevealed) {
                if (isCorrectAnswer) {
                  cardStyle = [styles.optionCard, styles.optionCardCorrect];
                  keyBoxStyle = [styles.keyBox, styles.keyBoxCorrect];
                  keyTextStyle = [styles.keyText, styles.keyTextWhite];
                  optTextStyle = [styles.optionText, styles.optionTextCorrect];
                } else if (isWrongSelection) {
                  cardStyle = [styles.optionCard, styles.optionCardWrong];
                  keyBoxStyle = [styles.keyBox, styles.keyBoxWrong];
                  keyTextStyle = [styles.keyText, styles.keyTextWhite];
                  optTextStyle = [styles.optionText, styles.optionTextWrong];
                }
              } else if (isSelected) {
                cardStyle = [styles.optionCard, styles.optionCardSelected];
                keyBoxStyle = [styles.keyBox, styles.keyBoxSelected];
                keyTextStyle = [styles.keyText, styles.keyTextWhite];
                optTextStyle = [styles.optionText, styles.optionTextSelected];
              }

              return (
                <TouchableOpacity
                  key={index}
                  style={cardStyle}
                  onPress={() => {
                    AudioService.playSound('click');
                    setSelectedAnswer(index);
                  }}
                  activeOpacity={0.88}
                  disabled={resultState !== 'none'}
                >
                  <View style={keyBoxStyle}>
                    <Text style={keyTextStyle}>
                      {isAnswerRevealed && isCorrectAnswer
                        ? '✓'
                        : isAnswerRevealed && isWrongSelection
                        ? '✕'
                        : `${index + 1}`}
                    </Text>
                  </View>
                  <Text style={optTextStyle}>{optText}</Text>
                  {Platform.OS === 'web' && (
                    <View style={styles.shortcutPill}>
                      <Text style={styles.shortcutPillText}>[{index + 1}]</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* ── Bottom Action Bar (Normal State) ── */}
      {resultState === 'none' && (
        <View style={styles.bottomBarWrapper}>
          <View style={styles.bottomBarContent}>
            <TouchableOpacity
              style={[styles.skipBtn, isPressingSkip && styles.skipBtnPressed]}
              onPress={handleSafeBack}
              onPressIn={() => setIsPressingSkip(true)}
              onPressOut={() => setIsPressingSkip(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.skipBtnText}>BỎ QUA</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.checkBtn,
                selectedAnswer === null
                  ? styles.checkBtnDisabled
                  : isPressingCheck
                  ? styles.checkBtnPressed
                  : styles.checkBtnActive,
              ]}
              onPress={handleCheck}
              onPressIn={() => selectedAnswer !== null && setIsPressingCheck(true)}
              onPressOut={() => setIsPressingCheck(false)}
              disabled={selectedAnswer === null}
              activeOpacity={0.9}
            >
              <Text
                style={[
                  styles.checkBtnText,
                  selectedAnswer === null && styles.checkBtnTextDisabled,
                ]}
              >
                KIỂM TRA
              </Text>
            </TouchableOpacity>
          </View>
          {Platform.OS === 'web' && (
            <View style={styles.keyboardHintsBar}>
              <Text style={styles.keyboardHintsText}>
                ⌨️ Phím 1-4: Chọn đáp án • Enter: Kiểm tra • Esc: Thoát bài học
              </Text>
            </View>
          )}
        </View>
      )}

      {/* ── Duolingo Animated Result Drawer (Dark Emerald & Crimson) ── */}
      {resultState !== 'none' && (
        <View
          style={[
            styles.resultDrawer,
            resultState === 'success'
              ? styles.resultDrawerSuccess
              : resultState === 'no_hearts'
              ? styles.resultDrawerDanger
              : styles.resultDrawerError,
          ]}
        >
          <View style={styles.resultDrawerContent}>
            <View style={styles.resultHeaderRow}>
              <View
                style={[
                  styles.resultIconBubble,
                  resultState === 'success'
                    ? styles.resultIconBubbleSuccess
                    : styles.resultIconBubbleError,
                ]}
              >
                <Text style={styles.resultIconChar}>
                  {resultState === 'success' ? '✓' : resultState === 'no_hearts' ? '💔' : '✕'}
                </Text>
              </View>

              <View style={styles.resultTextCol}>
                <View style={styles.resultTitleRow}>
                  <Text
                    style={[
                      styles.resultTitleText,
                      resultState === 'success'
                        ? styles.resultTitleSuccess
                        : resultState === 'no_hearts'
                        ? styles.resultTitleDanger
                        : styles.resultTitleError,
                    ]}
                  >
                    {resultState === 'success'
                      ? 'Xuất sắc! 🎉'
                      : resultState === 'no_hearts'
                      ? 'Hết Tim Rồi!'
                      : 'Chưa chính xác'}
                  </Text>
                  {resultState === 'success' && (
                    <View style={styles.rewardXpBadge}>
                      <Text style={styles.rewardXpText}>+{lesson.xpReward} XP</Text>
                    </View>
                  )}
                </View>

                {resultState !== 'success' && resultState !== 'no_hearts' && (
                  <View style={styles.correctAnswerNotice}>
                    <Text style={styles.correctAnswerNoticeLabel}>ĐÁP ÁN ĐÚNG LÀ:</Text>
                    <View style={styles.correctAnswerNoticeBox}>
                      <Text style={styles.correctAnswerNoticeText}>
                        {lesson.options[lesson.correctAnswer]}
                      </Text>
                    </View>
                  </View>
                )}

                <Text style={styles.resultExplanationText}>{lesson.explanation}</Text>

                {resultState === 'failure' && (
                  <Text style={styles.heartLossText}>Bạn đã mất 1 tim! Còn lại {hearts} ❤️</Text>
                )}
              </View>
            </View>

            <View style={styles.resultActionsCol}>
              {resultState === 'no_hearts' ? (
                <View style={styles.noHeartsActionGroup}>
                  <TouchableOpacity
                    style={[styles.continueActionBtn, styles.refillHeartsBtn]}
                    onPress={handleRefillHearts}
                    activeOpacity={0.88}
                  >
                    <Text style={styles.continueActionBtnText}>HỒI 5 TIM (+❤️)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.continueActionBtn, styles.exitNoHeartsBtn]}
                    onPress={handleSafeBack}
                    activeOpacity={0.88}
                  >
                    <Text style={styles.exitBtnText}>VỀ LỘ TRÌNH</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.continueActionBtn,
                    resultState === 'success'
                      ? styles.continueBtnSuccess
                      : styles.continueBtnError,
                  ]}
                  onPress={handleContinue}
                  activeOpacity={0.88}
                >
                  <Text style={styles.continueActionBtnText}>
                    {resultState === 'success'
                      ? 'HOÀN THÀNH ➔'
                      : 'ĐÃ HIỂU ➔'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.duo.bg, // #131F24
  },

  // ── Top Navigation Bar ──
  topBarWrapper: {
    width: '100%' as any,
    borderBottomWidth: 1,
    borderBottomColor: Colors.duo.border, // #202F36
    backgroundColor: Colors.duo.bg,
    paddingVertical: 12,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  topBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 960,
    width: '100%' as any,
    alignSelf: 'center',
    gap: 16,
  },
  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.duo.card,
    borderWidth: 2,
    borderColor: Colors.duo.border,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer' as any,
          transition: 'all 0.12s ease' as any,
        }
      : {}),
  },
  closeBtnText: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.duo.textMuted,
  },
  progressBarTrack: {
    flex: 1,
    height: 16,
    backgroundColor: Colors.duo.border, // #202F36
    borderRadius: Radius.full,
    overflow: 'hidden',
    position: 'relative',
  },
  progressBarFill: {
    height: '100%' as any,
    backgroundColor: Colors.duo.green, // #58CC02
    borderRadius: Radius.full,
    position: 'relative',
    ...(Platform.OS === 'web'
      ? {
          transition: 'width 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)' as any,
        }
      : {}),
  },
  progressBarHighlight: {
    position: 'absolute',
    top: 2,
    left: 8,
    right: 8,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.38)',
    borderRadius: Radius.full,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heartsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.duo.card,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 75, 75, 0.35)',
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.cardBevel,
    gap: 6,
  },
  heartIcon: {
    fontSize: 16,
  },
  heartsCount: {
    fontFamily: 'Rubik',
    fontSize: 15,
    fontWeight: '800',
    color: Colors.duo.red,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.duo.card,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 200, 0, 0.35)',
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.cardBevel,
    gap: 4,
  },
  xpIcon: {
    fontSize: 14,
  },
  xpCount: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.gold,
  },

  // ── Scroll Content ──
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    paddingBottom: 120,
    alignItems: 'center',
  },
  mainContainer: {
    maxWidth: 680,
    width: '100%' as any,
    alignSelf: 'center',
  },

  // ── Badge & Question ──
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginBottom: 12,
  },
  unitBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(28, 176, 246, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.duo.blue,
    gap: 6,
  },
  unitBadgeDot: {
    fontSize: 8,
    color: Colors.duo.blue,
  },
  unitBadgeText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.blue,
    letterSpacing: 0.5,
  },
  questionTitle: {
    fontFamily: 'Rubik',
    fontSize: 23,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 32,
    marginBottom: 12,
  },

  // ── Mascot Speech Bubble ──
  mascotSpeechRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    gap: 12,
  },
  mascotAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.duo.card,
    borderWidth: 2,
    borderColor: Colors.duo.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  mascotAvatarEmoji: {
    fontSize: 24,
  },
  mascotOnlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.duo.green,
    borderWidth: 2,
    borderColor: Colors.duo.card,
  },
  speechBubble: {
    flex: 1,
    backgroundColor: Colors.duo.card,
    borderWidth: 1.5,
    borderColor: Colors.duo.cardLightBorder,
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.cardBevel,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    position: 'relative',
  },
  speechBubbleArrow: {
    position: 'absolute',
    left: -7,
    top: 14,
    width: 0,
    height: 0,
    borderTopWidth: 6,
    borderTopColor: 'transparent',
    borderBottomWidth: 6,
    borderBottomColor: 'transparent',
    borderRightWidth: 7,
    borderRightColor: Colors.duo.cardLightBorder,
  },
  speechBubbleText: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    fontWeight: '600',
    color: Colors.duo.textMuted,
    lineHeight: 20,
  },

  // ── Notation Keycap ──
  notationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    gap: 10,
  },
  keycap: {
    backgroundColor: Colors.duo.cardLight,
    borderWidth: 2,
    borderColor: Colors.duo.cardLightBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  keycapText: {
    fontFamily: 'monospace',
    fontSize: 18,
    fontWeight: '800',
    color: Colors.duo.blue,
  },
  keycapLabel: {
    fontFamily: 'Nunito Sans',
    fontSize: 13,
    fontWeight: '600',
    color: Colors.duo.textMuted,
  },

  // ── 3D Cube Stage ──
  cubeStage: {
    backgroundColor: Colors.duo.card, // #182228
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.border,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    position: 'relative',
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)' as any,
        }
      : {}),
  },
  cubeGlowBackdrop: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    filter: 'blur(30px)' as any,
  },
  situationHeader: {
    alignItems: 'center',
    marginBottom: 12,
    zIndex: 10,
    width: '100%' as any,
    paddingHorizontal: 8,
  },
  situationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 200, 0, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 200, 0, 0.35)',
    gap: 6,
    marginBottom: 6,
  },
  situationPillIcon: {
    fontSize: 14,
  },
  situationPillTitle: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.gold,
    letterSpacing: 0.6,
  },
  situationDesc: {
    fontFamily: 'Nunito Sans',
    fontSize: 13,
    fontWeight: '600',
    color: '#E2E8F0',
    textAlign: 'center',
    lineHeight: 18,
  },
  highlightBadgeBar: {
    marginBottom: 10,
    alignItems: 'center',
    zIndex: 10,
  },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(19, 31, 36, 0.94)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 8,
  },
  highlightDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  highlightBadgeText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '700',
    color: '#E2E8F0',
  },
  highlightBadgeLetter: {
    fontWeight: '900',
    fontSize: 13,
  },
  canvasContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  facePickerContainer: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
    width: '100%' as any,
  },
  facePickerTitle: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.textMuted,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  facePickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  facePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.duo.cardLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.duo.cardLightBorder,
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.cardBevel,
    gap: 6,
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer' as any,
          transition: 'all 0.12s ease' as any,
        }
      : {}),
  },
  facePickerBtnActive: {
    borderWidth: 2,
    borderBottomWidth: 3,
  },
  facePickerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  facePickerText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },
  facePickerSub: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.duo.textSubtle,
  },
  facePickerTextActive: {
    color: '#FFFFFF',
  },
  cubeInteractiveHint: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cubeInteractiveHintText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '700',
    color: Colors.duo.textMuted,
    letterSpacing: 0.3,
  },

  // ── 3D Tactile Option Cards ──
  optionsList: {
    gap: 12,
    marginBottom: 20,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: Colors.duo.cardLight, // #1F2D38
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Colors.duo.cardLightBorder, // #2A3F4F
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel, // #141B20
    gap: 14,
    position: 'relative',
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer' as any,
          transition: 'all 0.12s ease' as any,
        }
      : {}),
  },
  optionCardSelected: {
    backgroundColor: 'rgba(28, 176, 246, 0.16)',
    borderColor: Colors.duo.blue,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.blueDark,
  },
  optionCardCorrect: {
    backgroundColor: 'rgba(88, 204, 2, 0.18)',
    borderColor: Colors.duo.green,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.greenDark,
  },
  optionCardWrong: {
    backgroundColor: 'rgba(255, 75, 75, 0.18)',
    borderColor: Colors.duo.red,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.redDark,
  },

  keyBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.duo.cardLightBorder,
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.cardBevel,
    backgroundColor: Colors.duo.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBoxSelected: {
    borderColor: Colors.duo.blueDark,
    backgroundColor: Colors.duo.blue,
  },
  keyBoxCorrect: {
    borderColor: Colors.duo.greenDark,
    backgroundColor: Colors.duo.green,
  },
  keyBoxWrong: {
    borderColor: Colors.duo.redDark,
    backgroundColor: Colors.duo.red,
  },
  keyText: {
    fontFamily: 'Rubik',
    fontSize: 15,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },
  keyTextWhite: {
    color: '#FFFFFF',
  },
  optionText: {
    fontFamily: 'Nunito Sans',
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
    lineHeight: 22,
  },
  optionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  optionTextCorrect: {
    color: '#87FE45',
    fontWeight: '800',
  },
  optionTextWrong: {
    color: '#FFA8A8',
    fontWeight: '800',
  },
  shortcutPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  shortcutPillText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '700',
    color: Colors.duo.textMuted,
  },

  // ── Bottom Action Bar ──
  bottomBarWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 2,
    borderTopColor: Colors.duo.border,
    backgroundColor: Colors.duo.card,
    paddingVertical: 16,
    paddingHorizontal: 24,
    zIndex: 50,
  },
  bottomBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 960,
    width: '100%' as any,
    alignSelf: 'center',
  },
  skipBtn: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.duo.border,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    backgroundColor: Colors.duo.cardLight,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  skipBtnPressed: {
    borderBottomWidth: 2,
    transform: [{ translateY: 2 }],
  },
  skipBtnText: {
    fontFamily: 'Rubik',
    fontSize: 15,
    fontWeight: '800',
    color: Colors.duo.textMuted,
    letterSpacing: 0.8,
  },

  checkBtn: {
    paddingHorizontal: 38,
    paddingVertical: 14,
    borderRadius: 14,
    borderBottomWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnActive: {
    backgroundColor: Colors.duo.green,
    borderBottomColor: Colors.duo.greenDark,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  checkBtnPressed: {
    backgroundColor: Colors.duo.green,
    borderBottomColor: Colors.duo.greenDark,
    borderBottomWidth: 2,
    transform: [{ translateY: 2 }],
  },
  checkBtnDisabled: {
    backgroundColor: Colors.duo.border,
    borderBottomColor: Colors.duo.cardBevel,
    ...(Platform.OS === 'web' ? { cursor: 'not-allowed' as any } : {}),
  },
  checkBtnText: {
    fontFamily: 'Rubik',
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  checkBtnTextDisabled: {
    color: Colors.duo.textSubtle,
  },
  keyboardHintsBar: {
    alignItems: 'center',
    marginTop: 8,
  },
  keyboardHintsText: {
    fontFamily: 'Nunito Sans',
    fontSize: 11,
    fontWeight: '600',
    color: Colors.duo.textSubtle,
  },

  // ── Result Drawer (Duolingo Style) ──
  resultDrawer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 24,
    paddingBottom: 28,
    paddingHorizontal: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 3,
    zIndex: 60,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.5)' as any,
        }
      : {}),
  },
  resultDrawerSuccess: {
    backgroundColor: '#142817', // Dark Emerald
    borderTopColor: '#276C20',
  },
  resultDrawerError: {
    backgroundColor: '#2D1619', // Dark Crimson
    borderTopColor: '#782026',
  },
  resultDrawerDanger: {
    backgroundColor: '#35161C',
    borderTopColor: '#881F2B',
  },

  resultDrawerContent: {
    maxWidth: 960,
    width: '100%' as any,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
    flexWrap: 'wrap',
  },
  resultHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    flex: 1,
    minWidth: 280,
  },
  resultIconBubble: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
  },
  resultIconBubbleSuccess: {
    backgroundColor: Colors.duo.green,
    borderBottomColor: Colors.duo.greenDark,
  },
  resultIconBubbleError: {
    backgroundColor: Colors.duo.red,
    borderBottomColor: Colors.duo.redDark,
  },
  resultIconChar: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  resultTextCol: {
    flex: 1,
  },
  resultTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  resultTitleText: {
    fontFamily: 'Rubik',
    fontSize: 24,
    fontWeight: '800',
  },
  resultTitleSuccess: {
    color: Colors.duo.green,
  },
  resultTitleError: {
    color: Colors.duo.red,
  },
  resultTitleDanger: {
    color: '#FF6B6B',
  },
  rewardXpBadge: {
    backgroundColor: 'rgba(255, 200, 0, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.duo.gold,
  },
  rewardXpText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.gold,
  },
  correctAnswerNotice: {
    marginVertical: 6,
  },
  correctAnswerNoticeLabel: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: '#FFA8A8',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  correctAnswerNoticeBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderWidth: 1,
    borderColor: '#782026',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  correctAnswerNoticeText: {
    fontFamily: 'Nunito Sans',
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resultExplanationText: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    fontWeight: '600',
    color: '#E2E8F0',
    lineHeight: 20,
    marginTop: 4,
  },
  heartLossText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '700',
    color: '#FF8A8A',
    marginTop: 6,
  },

  resultActionsCol: {
    alignItems: 'flex-end',
  },
  noHeartsActionGroup: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  continueActionBtn: {
    paddingHorizontal: 36,
    paddingVertical: 16,
    borderRadius: 16,
    borderBottomWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 160,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  continueBtnSuccess: {
    backgroundColor: Colors.duo.green,
    borderBottomColor: Colors.duo.greenDark,
  },
  continueBtnError: {
    backgroundColor: Colors.duo.red,
    borderBottomColor: Colors.duo.redDark,
  },
  refillHeartsBtn: {
    backgroundColor: Colors.duo.blue,
    borderBottomColor: Colors.duo.blueDark,
  },
  exitNoHeartsBtn: {
    backgroundColor: Colors.duo.cardLight,
    borderBottomColor: Colors.duo.cardBevel,
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
  },
  continueActionBtnText: {
    fontFamily: 'Rubik',
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  exitBtnText: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.textMuted,
    textTransform: 'uppercase',
  },
});
