import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Image,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LESSONS } from '@/data/lessons';
import useGameStore from '@/store/gameStore';
import RubiksCube3DAdvanced from '@/components/RubiksCube3DAdvanced';

const { width } = Dimensions.get('window');

// ─── Design tokens ────────────────────────────────────────────────────
const DUO_GREEN = '#58CC02';
const DUO_GREEN_DARK = '#4CAF00';
const DUO_BLUE = '#1CB0F6';
const DUO_RED = '#FF4B4B';
const DUO_GOLD = '#FFD900';
const DUO_ORANGE = '#FF9600';
const BG_DARK = '#131F24';
const BG_CARD = '#1F2D38';
const BG_CARD_BORDER = '#2A3F4F';
const TEXT_LIGHT = '#FFFFFF';
const TEXT_MUTED = '#9DA5A8';
// ──────────────────────────────────────────────────────────────────────

// Quiz state for Duolingo-style step: select → reveal → continue
type QuizStepState = 'unanswered' | 'correct' | 'wrong';

const PASSING_SCORE = 70; // Cần đạt tối thiểu 70% để hoàn thành bài và qua màn

export const LessonDetailScreen: React.FC = () => {
  const params = useLocalSearchParams();
  const lessonId = (params.id || params.lessonId) as string;
  const { lessonProgress, addLessonProgress, addXP } = useGameStore();

  const [currentContentIndex, setCurrentContentIndex] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Duolingo quiz step state
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizStepState, setQuizStepState] = useState<QuizStepState>('unanswered');

  // Animations
  const feedbackAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const celebrationAnim = useRef(new Animated.Value(0)).current;

  const lesson = LESSONS.find((l) => l.id === lessonId);

  if (!lesson) {
    return (
      <View style={styles.root}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push('/lessons')} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Lesson Not Found</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Could not find this lesson.</Text>
        </View>
      </View>
    );
  }

  const currentContent = lesson.content[currentContentIndex];
  const currentQuestion = lesson.quiz[currentQuestionIndex];
  const totalSteps = lesson.content.length + lesson.quiz.length;
  const currentStep = showQuiz
    ? lesson.content.length + currentQuestionIndex
    : currentContentIndex;
  const progressPct = Math.round((currentStep / totalSteps) * 100);

  const handleNextContent = () => {
    if (currentContentIndex < lesson.content.length - 1) {
      setCurrentContentIndex(currentContentIndex + 1);
    } else {
      setShowQuiz(true);
    }
  };

  const handlePrevContent = () => {
    if (currentContentIndex > 0) {
      setCurrentContentIndex(currentContentIndex - 1);
    }
  };

  const handleGoBack = () => {
    if (router.canGoBack()) router.back();
    else router.push('/lessons');
  };

  // ── Select answer (Duolingo style: select first, then reveal) ──
  const handleSelectAnswer = (answerIndex: number) => {
    if (quizStepState !== 'unanswered') return; // already answered
    setSelectedAnswer(answerIndex);
  };

  // ── Confirm answer ──
  const handleConfirmAnswer = () => {
    if (selectedAnswer === null) return;
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    if (isCorrect) {
      setQuizStepState('correct');
      Animated.spring(feedbackAnim, { toValue: 1, useNativeDriver: true }).start();
    } else {
      setQuizStepState('wrong');
      // Shake animation
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }
  };

  // ── Continue to next question ──
  const handleContinueQuiz = () => {
    if (selectedAnswer === null) return;

    const newAnswers = [...quizAnswers, selectedAnswer];
    setQuizAnswers(newAnswers);

    // Reset step state
    setSelectedAnswer(null);
    setQuizStepState('unanswered');
    feedbackAnim.setValue(0);

    if (currentQuestionIndex < lesson.quiz.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Quiz done
      const correctAnswers = newAnswers.filter(
        (answer, idx) => answer === lesson.quiz[idx].correctAnswer
      ).length;
      const score = Math.round((correctAnswers / lesson.quiz.length) * 100);
      const hasPassed = score >= PASSING_SCORE;

      const prevProg = lessonProgress.find((p) => p.lessonId === lesson.id);
      const wasAlreadyCompleted = !!prevProg?.completed;

      addLessonProgress({
        userId: 'temp-user',
        lessonId: lesson.id,
        completed: hasPassed || wasAlreadyCompleted,
        startedAt: prevProg?.startedAt || new Date().toISOString(),
        completedAt: hasPassed ? new Date().toISOString() : prevProg?.completedAt,
        quizScore: score,
      });

      if (hasPassed && !wasAlreadyCompleted) {
        addXP(lesson.xpReward);
        if (score === 100) {
          addXP(25); // Bonus XP for perfect score
        }
      }

      setQuizCompleted(true);

      Animated.spring(celebrationAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleRetryQuiz = () => {
    setQuizAnswers([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setQuizStepState('unanswered');
    setQuizCompleted(false);
    feedbackAnim.setValue(0);
    celebrationAnim.setValue(0);
  };

  const handleReviewLesson = () => {
    setQuizAnswers([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setQuizStepState('unanswered');
    setShowQuiz(false);
    setCurrentContentIndex(0);
    setQuizCompleted(false);
    feedbackAnim.setValue(0);
    celebrationAnim.setValue(0);
  };

  // ── Content Renderer ──
  const ContentRenderer = ({ content }: { content: typeof lesson.content[0] }) => {
    switch (content.type) {
      case 'text':
        return (
          <View style={styles.contentCard}>
            <View style={styles.contentCardHeader}>
              <View style={[styles.contentTypeBadge, { backgroundColor: 'rgba(28,176,246,0.15)', borderColor: DUO_BLUE }]}>
                <Text style={[styles.contentTypeBadgeText, { color: DUO_BLUE }]}>LESSON</Text>
              </View>
            </View>
            <Text style={styles.contentTitle}>{content.title}</Text>
            <Text style={styles.contentDesc}>{content.description}</Text>
            {content.data && (
              <View style={styles.codeBlock}>
                <Text style={styles.codeBlockLabel}>📋 NOTATION REFERENCE</Text>
                <Text style={styles.codeText}>{content.data}</Text>
              </View>
            )}
          </View>
        );
      case 'image':
        return (
          <View style={styles.contentCard}>
            <View style={styles.contentCardHeader}>
              <View style={[styles.contentTypeBadge, { backgroundColor: 'rgba(206,130,255,0.15)', borderColor: '#CE82FF' }]}>
                <Text style={[styles.contentTypeBadgeText, { color: '#CE82FF' }]}>VISUAL</Text>
              </View>
            </View>
            <Text style={styles.contentTitle}>{content.title}</Text>
            <Image source={{ uri: content.data }} style={styles.contentImage} />
            <Text style={styles.contentDesc}>{content.description}</Text>
          </View>
        );
      case '3d':
        return (
          <View style={styles.contentCard}>
            <View style={styles.contentCardHeader}>
              <View style={[styles.contentTypeBadge, { backgroundColor: 'rgba(88,204,2,0.15)', borderColor: DUO_GREEN }]}>
                <Text style={[styles.contentTypeBadgeText, { color: DUO_GREEN }]}>3D INTERACTIVE</Text>
              </View>
            </View>
            <Text style={styles.contentTitle}>{content.title}</Text>
            <Text style={styles.contentDesc}>{content.description}</Text>
            <View style={styles.cubeContainer}>
              <RubiksCube3DAdvanced size={240} interactive={true} />
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  // ── Completion / Result Screen ──
  if (quizCompleted) {
    const correctAnswers = quizAnswers.filter(
      (answer, idx) => answer === lesson.quiz[idx].correctAnswer
    ).length;
    const score = Math.round((correctAnswers / lesson.quiz.length) * 100);
    const hasPassed = score >= PASSING_SCORE;
    const isPerfect = score === 100;

    return (
      <View style={styles.root}>
        <ScrollView contentContainerStyle={styles.completionScrollContent}>
          <Animated.View
            style={[
              styles.completionCard,
              !hasPassed && styles.completionCardFailed,
              {
                transform: [
                  {
                    scale: celebrationAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.85, 1],
                    }),
                  },
                ],
                opacity: celebrationAnim,
              },
            ]}
          >
            {hasPassed ? (
              <>
                <Text style={styles.completionEmoji}>{isPerfect ? '🎊' : '🎉'}</Text>
                <Text style={styles.completionTitle}>
                  {isPerfect ? 'Perfect Score!' : 'Vượt Qua Bài Học!'}
                </Text>
                <Text style={styles.completionSubtitle}>{lesson.title}</Text>

                <View style={styles.scoreRing}>
                  <Text style={styles.scoreRingValue}>{score}%</Text>
                  <Text style={styles.scoreRingLabel}>Điểm Đạt Được</Text>
                </View>

                <View style={styles.completionStats}>
                  <View style={[styles.completionStatItem, { backgroundColor: 'rgba(88,204,2,0.12)', borderColor: DUO_GREEN }]}>
                    <Text style={styles.completionStatEmoji}>⚡</Text>
                    <Text style={[styles.completionStatValue, { color: DUO_GREEN }]}>+{lesson.xpReward}</Text>
                    <Text style={styles.completionStatLabel}>XP Nhận Được</Text>
                  </View>
                  <View style={[styles.completionStatItem, { backgroundColor: 'rgba(255,217,0,0.12)', borderColor: DUO_GOLD }]}>
                    <Text style={styles.completionStatEmoji}>📗</Text>
                    <Text style={[styles.completionStatValue, { color: DUO_GOLD }]}>{correctAnswers}/{lesson.quiz.length}</Text>
                    <Text style={styles.completionStatLabel}>Số Câu Đúng</Text>
                  </View>
                  {isPerfect && (
                    <View style={[styles.completionStatItem, { backgroundColor: 'rgba(255,150,0,0.12)', borderColor: DUO_ORANGE }]}>
                      <Text style={styles.completionStatEmoji}>🏆</Text>
                      <Text style={[styles.completionStatValue, { color: DUO_ORANGE }]}>+25</Text>
                      <Text style={styles.completionStatLabel}>Bonus Perfect</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.completionCTA}
                  onPress={() => router.push('/lessons')}
                  activeOpacity={0.88}
                >
                  <Text style={styles.completionCTAText}>TIẾP TỤC →</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.completionEmoji}>💔</Text>
                <Text style={[styles.completionTitle, { color: DUO_RED }]}>
                  Chưa Đạt Yêu Cầu!
                </Text>
                <Text style={styles.completionSubtitle}>
                  Bạn chỉ đạt {score}%. Cần tối thiểu {PASSING_SCORE}% để vượt qua màn này.
                </Text>

                <View style={[styles.scoreRing, styles.scoreRingFailed]}>
                  <Text style={[styles.scoreRingValue, { color: DUO_RED }]}>{score}%</Text>
                  <Text style={[styles.scoreRingLabel, { color: '#FF7B7B' }]}>Cần ≥ {PASSING_SCORE}%</Text>
                </View>

                <View style={styles.completionStats}>
                  <View style={[styles.completionStatItem, { backgroundColor: 'rgba(255,75,75,0.08)', borderColor: DUO_RED }]}>
                    <Text style={styles.completionStatEmoji}>⚡</Text>
                    <Text style={[styles.completionStatValue, { color: DUO_RED }]}>+0 XP</Text>
                    <Text style={styles.completionStatLabel}>Chưa Đạt</Text>
                  </View>
                  <View style={[styles.completionStatItem, { backgroundColor: 'rgba(255,150,0,0.08)', borderColor: DUO_ORANGE }]}>
                    <Text style={styles.completionStatEmoji}>📗</Text>
                    <Text style={[styles.completionStatValue, { color: DUO_ORANGE }]}>{correctAnswers}/{lesson.quiz.length}</Text>
                    <Text style={styles.completionStatLabel}>Số Câu Đúng</Text>
                  </View>
                  <View style={[styles.completionStatItem, { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: BG_CARD_BORDER }]}>
                    <Text style={styles.completionStatEmoji}>🔒</Text>
                    <Text style={[styles.completionStatValue, { color: TEXT_MUTED }]}>Khóa</Text>
                    <Text style={styles.completionStatLabel}>Màn Kế Tiếp</Text>
                  </View>
                </View>

                <View style={styles.failActionsContainer}>
                  <TouchableOpacity
                    style={styles.retryCTA}
                    onPress={handleRetryQuiz}
                    activeOpacity={0.88}
                  >
                    <Text style={styles.retryCTAText}>🔄 LÀM LẠI BÀI TEST</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.reviewCTA}
                    onPress={handleReviewLesson}
                    activeOpacity={0.88}
                  >
                    <Text style={styles.reviewCTAText}>📖 ÔN LẠI LÝ THUYẾT</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.exitCTA}
                    onPress={() => router.push('/lessons')}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.exitCTAText}>✕ Rời bài học</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  // ── Quiz Screen ──
  if (showQuiz) {
    const isAnswered = quizStepState !== 'unanswered';
    const isCorrect = quizStepState === 'correct';
    const isWrong = quizStepState === 'wrong';

    return (
      <View style={styles.root}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backBtn}>
            <Text style={styles.backText}>✕</Text>
          </TouchableOpacity>
          <View style={styles.progressBarWrap}>
            <View style={styles.progressBarTrack}>
              <Animated.View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.round(
                      ((lesson.content.length + currentQuestionIndex) / totalSteps) * 100
                    )}%` as any,
                  },
                ]}
              />
            </View>
          </View>
          <View style={styles.questionCounter}>
            <Text style={styles.questionCounterText}>
              {currentQuestionIndex + 1}/{lesson.quiz.length}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.quizScroll} contentContainerStyle={styles.quizContent}>
          {/* Question badge */}
          <View style={styles.questionBadge}>
            <Text style={styles.questionBadgeText}>QUESTION {currentQuestionIndex + 1}</Text>
          </View>

          <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
            <Text style={styles.questionText}>{currentQuestion.question}</Text>
          </Animated.View>

          {/* Options */}
          <View style={styles.optionsGrid}>
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswer === idx;
              const isThisCorrect = idx === currentQuestion.correctAnswer;

              let optionStyle = styles.optionBtn;
              let letterStyle = styles.optionLetter;
              let textStyle = styles.optionText;

              if (isAnswered) {
                if (isThisCorrect) {
                  optionStyle = { ...styles.optionBtn, ...styles.optionCorrect } as any;
                  letterStyle = { ...styles.optionLetter, ...styles.optionLetterCorrect } as any;
                } else if (isSelected && !isThisCorrect) {
                  optionStyle = { ...styles.optionBtn, ...styles.optionWrong } as any;
                  letterStyle = { ...styles.optionLetter, ...styles.optionLetterWrong } as any;
                }
              } else if (isSelected) {
                optionStyle = { ...styles.optionBtn, ...styles.optionSelected } as any;
                letterStyle = { ...styles.optionLetter, ...styles.optionLetterSelected } as any;
              }

              return (
                <TouchableOpacity
                  key={idx}
                  style={optionStyle}
                  onPress={() => handleSelectAnswer(idx)}
                  activeOpacity={isAnswered ? 1 : 0.8}
                >
                  <View style={letterStyle}>
                    <Text style={styles.optionLetterText}>{String.fromCharCode(65 + idx)}</Text>
                  </View>
                  <Text style={textStyle}>{option}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Explanation after answering */}
          {isAnswered && (
            <Animated.View
              style={[
                styles.explanationCard,
                isCorrect ? styles.explanationCorrect : styles.explanationWrong,
                {
                  opacity: feedbackAnim,
                  transform: [
                    {
                      translateY: feedbackAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={[styles.explanationTitle, isCorrect ? { color: DUO_GREEN } : { color: DUO_RED }]}>
                {isCorrect ? '✓ Correct!' : '✗ Not quite'}
              </Text>
              <Text style={styles.explanationText}>
                {currentQuestion.explanation}
              </Text>
            </Animated.View>
          )}
        </ScrollView>

        {/* Bottom action bar */}
        <View
          style={[
            styles.quizFooter,
            isAnswered && isCorrect && styles.quizFooterCorrect,
            isAnswered && isWrong && styles.quizFooterWrong,
          ]}
        >
          {!isAnswered ? (
            <TouchableOpacity
              style={[
                styles.checkBtn,
                selectedAnswer === null && styles.checkBtnDisabled,
              ]}
              onPress={handleConfirmAnswer}
              disabled={selectedAnswer === null}
              activeOpacity={0.88}
            >
              <Text style={styles.checkBtnText}>CHECK</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.continueBtn, isCorrect ? styles.continueBtnCorrect : styles.continueBtnWrong]}
              onPress={handleContinueQuiz}
              activeOpacity={0.88}
            >
              <Text style={styles.continueBtnText}>CONTINUE</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  // ── Content Screen ──
  return (
    <View style={styles.root}>
      {/* Header with progress bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backBtn}>
          <Text style={styles.backText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.progressBarWrap}>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPct}%` as any },
              ]}
            />
          </View>
        </View>
        <View style={styles.questionCounter}>
          <Text style={styles.questionCounterText}>
            {currentContentIndex + 1}/{lesson.content.length}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
        <ContentRenderer content={currentContent} />
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Footer */}
      <View style={styles.contentFooter}>
        <TouchableOpacity
          style={[styles.prevBtn, currentContentIndex === 0 && styles.prevBtnDisabled]}
          onPress={handlePrevContent}
          disabled={currentContentIndex === 0}
          activeOpacity={0.8}
        >
          <Text style={[styles.prevBtnText, currentContentIndex === 0 && styles.prevBtnTextDisabled]}>
            ← BACK
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.nextBtn}
          onPress={handleNextContent}
          activeOpacity={0.88}
        >
          <Text style={styles.nextBtnText}>
            {currentContentIndex === lesson.content.length - 1 ? 'START QUIZ 🎯' : 'CONTINUE →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG_DARK },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: 16, color: DUO_RED, fontWeight: '700' },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: BG_DARK,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: BG_CARD,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  backText: { fontSize: 16, color: TEXT_MUTED, fontWeight: '700' },
  headerTitle: { fontSize: 17, fontWeight: '900', color: TEXT_LIGHT, flex: 1 },
  progressBarWrap: { flex: 1 },
  progressBarTrack: {
    height: 12,
    backgroundColor: BG_CARD,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: DUO_GREEN,
    borderRadius: 6,
  },
  questionCounter: {
    backgroundColor: BG_CARD,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
    minWidth: 40,
    alignItems: 'center',
  },
  questionCounterText: {
    fontSize: 11,
    fontWeight: '900',
    color: TEXT_MUTED,
  },

  // ── Content Screen ──
  contentScroll: { flex: 1 },
  contentCard: {
    margin: 16,
    backgroundColor: BG_CARD,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  contentCardHeader: { marginBottom: 12 },
  contentTypeBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  contentTypeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  contentTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: TEXT_LIGHT,
    marginBottom: 12,
    lineHeight: 30,
  },
  contentDesc: {
    fontSize: 16,
    color: TEXT_MUTED,
    lineHeight: 26,
    fontWeight: '600',
    marginBottom: 16,
  },
  codeBlock: {
    backgroundColor: '#0A1520',
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: DUO_BLUE,
  },
  codeBlockLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: DUO_BLUE,
    letterSpacing: 1,
    marginBottom: 8,
  },
  codeText: {
    fontSize: 15,
    color: TEXT_LIGHT,
    fontWeight: '700',
    lineHeight: 24,
  },
  contentImage: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    marginVertical: 16,
    backgroundColor: BG_CARD_BORDER,
  },
  cubeContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },

  // ── Content Footer ──
  contentFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: BG_DARK,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  prevBtn: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: BG_CARD_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },
  prevBtnDisabled: { borderColor: 'rgba(255,255,255,0.05)', opacity: 0.4 },
  prevBtnText: { fontSize: 14, fontWeight: '900', color: TEXT_MUTED },
  prevBtnTextDisabled: { color: 'rgba(255,255,255,0.2)' },
  nextBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: DUO_GREEN,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: DUO_GREEN_DARK,
    shadowColor: DUO_GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  nextBtnText: { fontSize: 16, fontWeight: '900', color: '#fff', letterSpacing: 0.4 },

  // ── Quiz Screen ──
  quizScroll: { flex: 1 },
  quizContent: { padding: 20 },
  questionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(88,204,2,0.12)',
    borderWidth: 1,
    borderColor: DUO_GREEN,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 16,
  },
  questionBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: DUO_GREEN,
    letterSpacing: 1,
  },
  questionText: {
    fontSize: 22,
    fontWeight: '900',
    color: TEXT_LIGHT,
    lineHeight: 32,
    marginBottom: 24,
  },
  optionsGrid: { gap: 12 },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BG_CARD,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: BG_CARD_BORDER,
    gap: 14,
  },
  optionSelected: {
    borderColor: DUO_BLUE,
    backgroundColor: 'rgba(28,176,246,0.1)',
  },
  optionCorrect: {
    borderColor: DUO_GREEN,
    backgroundColor: 'rgba(88,204,2,0.12)',
  },
  optionWrong: {
    borderColor: DUO_RED,
    backgroundColor: 'rgba(255,75,75,0.1)',
  },
  optionLetter: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: BG_CARD_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  optionLetterSelected: {
    backgroundColor: DUO_BLUE,
    borderColor: DUO_BLUE,
  },
  optionLetterCorrect: {
    backgroundColor: DUO_GREEN,
    borderColor: DUO_GREEN,
  },
  optionLetterWrong: {
    backgroundColor: DUO_RED,
    borderColor: DUO_RED,
  },
  optionLetterText: { fontSize: 16, fontWeight: '900', color: TEXT_LIGHT },
  optionText: { fontSize: 16, fontWeight: '700', color: TEXT_LIGHT, flex: 1 },

  // ── Explanation Card ──
  explanationCard: {
    marginTop: 20,
    borderRadius: 18,
    padding: 18,
    borderWidth: 2,
  },
  explanationCorrect: {
    backgroundColor: 'rgba(88,204,2,0.1)',
    borderColor: DUO_GREEN,
  },
  explanationWrong: {
    backgroundColor: 'rgba(255,75,75,0.1)',
    borderColor: DUO_RED,
  },
  explanationTitle: {
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 6,
  },
  explanationText: {
    fontSize: 14,
    color: TEXT_MUTED,
    fontWeight: '600',
    lineHeight: 22,
  },

  // ── Quiz Footer ──
  quizFooter: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: BG_DARK,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  quizFooterCorrect: { backgroundColor: 'rgba(88,204,2,0.08)' },
  quizFooterWrong: { backgroundColor: 'rgba(255,75,75,0.08)' },
  checkBtn: {
    backgroundColor: DUO_BLUE,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: '#1490D4',
    shadowColor: DUO_BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  checkBtnDisabled: {
    backgroundColor: BG_CARD,
    borderBottomColor: BG_CARD_BORDER,
    shadowOpacity: 0,
    elevation: 0,
  },
  checkBtnText: { fontSize: 16, fontWeight: '900', color: TEXT_LIGHT, letterSpacing: 0.5 },
  continueBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  continueBtnCorrect: {
    backgroundColor: DUO_GREEN,
    borderBottomColor: DUO_GREEN_DARK,
    shadowColor: DUO_GREEN,
  },
  continueBtnWrong: {
    backgroundColor: DUO_RED,
    borderBottomColor: '#CC3B3B',
    shadowColor: DUO_RED,
  },
  continueBtnText: { fontSize: 16, fontWeight: '900', color: '#fff', letterSpacing: 0.5 },

  // ── Completion Screen ──
  completionScrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: BG_DARK,
  },
  completionCard: {
    backgroundColor: BG_CARD,
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 440,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 20,
  },
  completionEmoji: { fontSize: 72, marginBottom: 16 },
  completionTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: TEXT_LIGHT,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  completionSubtitle: {
    fontSize: 15,
    color: TEXT_MUTED,
    fontWeight: '700',
    marginBottom: 28,
    textAlign: 'center',
  },
  scoreRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(88,204,2,0.12)',
    borderWidth: 6,
    borderColor: DUO_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    shadowColor: DUO_GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  scoreRingValue: {
    fontSize: 32,
    fontWeight: '900',
    color: DUO_GREEN,
  },
  scoreRingLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: TEXT_MUTED,
    letterSpacing: 0.5,
  },
  completionStats: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
    width: '100%',
  },
  completionStatItem: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  completionStatEmoji: { fontSize: 22, marginBottom: 4 },
  completionStatValue: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 2,
  },
  completionStatLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: TEXT_MUTED,
    textAlign: 'center',
  },
  completionCTA: {
    width: '100%',
    backgroundColor: DUO_GREEN,
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: DUO_GREEN_DARK,
    shadowColor: DUO_GREEN,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  completionCTAText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 0.5,
  },
  completionCardFailed: {
    borderColor: 'rgba(255, 75, 75, 0.4)',
  },
  scoreRingFailed: {
    backgroundColor: 'rgba(255, 75, 75, 0.12)',
    borderColor: DUO_RED,
    shadowColor: DUO_RED,
  },
  failActionsContainer: {
    width: '100%',
    gap: 12,
  },
  retryCTA: {
    width: '100%',
    backgroundColor: DUO_RED,
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: '#CC3B3B',
    shadowColor: DUO_RED,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  retryCTAText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 0.5,
  },
  reviewCTA: {
    width: '100%',
    backgroundColor: BG_CARD,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: DUO_BLUE,
  },
  reviewCTAText: {
    fontSize: 15,
    fontWeight: '900',
    color: DUO_BLUE,
    letterSpacing: 0.5,
  },
  exitCTA: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitCTAText: {
    fontSize: 14,
    fontWeight: '700',
    color: TEXT_MUTED,
  },
});

export default LessonDetailScreen;
