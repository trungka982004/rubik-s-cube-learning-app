import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LESSONS } from '@/data/lessons';
import useGameStore from '@/store/gameStore';
import RubiksCube3DAdvanced from '@/components/RubiksCube3DAdvanced';

export const LessonDetailScreen: React.FC = () => {
  const { lessonId } = useLocalSearchParams();
  const { addLessonProgress, addXP } = useGameStore();
  const [currentContentIndex, setCurrentContentIndex] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const lesson = LESSONS.find((l) => l.id === lessonId);

  if (!lesson) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Lesson not found</Text>
      </View>
    );
  }

  const currentContent = lesson.content[currentContentIndex];
  const currentQuestion = lesson.quiz[currentQuestionIndex];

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

  const handleAnswerQuestion = (answerIndex: number) => {
    const newAnswers = [...quizAnswers, answerIndex];
    setQuizAnswers(newAnswers);

    if (currentQuestionIndex < lesson.quiz.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Quiz completed
      const correctAnswers = newAnswers.filter(
        (answer, idx) => answer === lesson.quiz[idx].correctAnswer
      ).length;
      const score = Math.round((correctAnswers / lesson.quiz.length) * 100);

      addLessonProgress({
        userId: 'temp-user',
        lessonId: lesson.id,
        completed: true,
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        quizScore: score,
      });

      addXP(lesson.xpReward);
      setQuizCompleted(true);
    }
  };

  const handleCompletionContinue = () => {
    router.back();
  };

  const ContentRenderer = ({ content }: { content: typeof lesson.content[0] }) => {
    switch (content.type) {
      case 'text':
        return (
          <View style={styles.contentText}>
            <Text style={styles.contentTitle}>{content.title}</Text>
            <Text style={styles.contentDescription}>{content.description}</Text>
            <View style={styles.codeBlock}>
              <Text style={styles.codeText}>{content.data}</Text>
            </View>
          </View>
        );
      case 'image':
        return (
          <View style={styles.contentImage}>
            <Text style={styles.contentTitle}>{content.title}</Text>
            <Image source={{ uri: content.data }} style={styles.image} />
            <Text style={styles.contentDescription}>{content.description}</Text>
          </View>
        );
      case '3d':
        return (
          <View style={styles.content3d}>
            <Text style={styles.contentTitle}>{content.title}</Text>
            <RubiksCube3DAdvanced size={220} interactive={true} />
            <Text style={styles.contentDescription}>{content.description}</Text>
          </View>
        );
      default:
        return null;
    }
  };

  if (quizCompleted) {
    const correctAnswers = quizAnswers.filter(
      (answer, idx) => answer === lesson.quiz[idx].correctAnswer
    ).length;
    const score = Math.round((correctAnswers / lesson.quiz.length) * 100);

    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.completionContent}>
          <View style={styles.completionCard}>
            <Text style={styles.completionEmoji}>🎉</Text>
            <Text style={styles.completionTitle}>Lesson Completed!</Text>
            <Text style={styles.completionSubtitle}>{lesson.title}</Text>

            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>Your Score</Text>
              <Text style={styles.scoreValue}>{score}%</Text>
              <View style={styles.scoreBar}>
                <View style={[styles.scoreFill, { width: `${score}%` }]} />
              </View>
            </View>

            <View style={styles.rewardsContainer}>
              <View style={styles.rewardItem}>
                <Text style={styles.rewardIcon}>⭐</Text>
                <Text style={styles.rewardText}>+{lesson.xpReward} XP</Text>
              </View>
              {score === 100 && (
                <View style={styles.rewardItem}>
                  <Text style={styles.rewardIcon}>🏆</Text>
                  <Text style={styles.rewardText}>Perfect Score!</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleCompletionContinue}
            >
              <Text style={styles.continueButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (showQuiz) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Quiz</Text>
          <Text style={styles.questionNumber}>
            {currentQuestionIndex + 1}/{lesson.quiz.length}
          </Text>
        </View>

        <ScrollView style={styles.quizContent}>
          <View style={styles.quizCard}>
            <Text style={styles.questionText}>{currentQuestion.question}</Text>

            <View style={styles.optionsContainer}>
              {currentQuestion.options.map((option, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.optionButton}
                  onPress={() => handleAnswerQuestion(idx)}
                  activeOpacity={0.7}
                >
                  <View style={styles.optionCircle}>
                    <Text style={styles.optionLetter}>
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </View>
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {lesson.title}
        </Text>
        <Text style={styles.progressText}>
          {currentContentIndex + 1}/{lesson.content.length}
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ContentRenderer content={currentContent} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.navButton, currentContentIndex === 0 && styles.navButtonDisabled]}
          onPress={handlePrevContent}
          disabled={currentContentIndex === 0}
        >
          <Text style={styles.navButtonText}>← Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.nextButton}
          onPress={handleNextContent}
          activeOpacity={0.8}
        >
          <Text style={styles.nextButtonText}>
            {currentContentIndex === lesson.content.length - 1 ? 'Start Quiz' : 'Next →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    width: 60,
    textAlign: 'right',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  contentText: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  contentTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  contentDescription: {
    fontSize: 15,
    color: '#555',
    lineHeight: 24,
    marginBottom: 16,
  },
  codeBlock: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#00D4FF',
  },
  codeText: {
    fontSize: 13,
    color: '#333',
    fontFamily: 'Menlo',
    fontWeight: '500',
    lineHeight: 20,
  },
  contentImage: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    marginVertical: 16,
  },
  content3d: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  quizContent: {
    flex: 1,
    padding: 20,
  },
  quizCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 24,
    lineHeight: 27,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E8E8E8',
    backgroundColor: '#F9F9F9',
    activeOpacity: 0.8,
  },
  optionCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00D4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionLetter: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  navButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#00D4FF',
    alignItems: 'center',
  },
  navButtonDisabled: {
    borderColor: '#E8E8E8',
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00D4FF',
  },
  nextButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FF6B9D',
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  completionContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  completionCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  completionEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  completionTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  completionSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  scoreCard: {
    width: '100%',
    backgroundColor: '#F5F7FA',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
    marginBottom: 8,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FF6B9D',
    marginBottom: 12,
  },
  scoreBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    backgroundColor: '#FF6B9D',
    borderRadius: 4,
  },
  rewardsContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 24,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5FA',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  rewardIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  rewardText: {
    fontSize: 14,
    color: '#FF6B9D',
    fontWeight: '700',
  },
  continueButton: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#FF6B9D',
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
    marginTop: 40,
  },
  questionNumber: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    width: 60,
    textAlign: 'right',
  },
});

export default LessonDetailScreen;
