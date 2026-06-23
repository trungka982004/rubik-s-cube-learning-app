import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Animated,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LESSONS } from '@/data/lessons';
import useGameStore from '@/store/gameStore';
import BottomNavigation from '@/components/BottomNavigation';

const { width } = Dimensions.get('window');

export const LessonsScreen: React.FC = () => {
  const { lessonProgress, setCurrentLesson } = useGameStore();
  const [expandedLesson, setExpandedLesson] = useState<string | null>(null);

  const getProgressForLesson = (lessonId: string) => {
    return lessonProgress.find((p) => p.lessonId === lessonId);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '#4CAF50';
      case 'intermediate':
        return '#FF9800';
      case 'advanced':
        return '#F44336';
      default:
        return '#999';
    }
  };

  const handleLessonPress = (lesson: typeof LESSONS[0]) => {
    setCurrentLesson(lesson.id);
    router.push(`/lesson/${lesson.id}`);
  };

  const LessonCard = ({ lesson }: { lesson: typeof LESSONS[0] }) => {
    const progress = getProgressForLesson(lesson.id);
    const isCompleted = progress?.completed ?? false;

    return (
      <View style={styles.lessonCard}>
        <TouchableOpacity
          style={styles.cardContent}
          onPress={() => setExpandedLesson(expandedLesson === lesson.id ? null : lesson.id)}
          activeOpacity={0.7}
        >
          <View style={styles.cardHeader}>
            <View style={styles.lessonNumberContainer}>
              <Text style={styles.lessonNumber}>{lesson.order}</Text>
            </View>
            <View style={styles.lessonInfo}>
              <Text style={styles.lessonTitle}>{lesson.title}</Text>
              <View style={styles.metaRow}>
                <Text
                  style={[
                    styles.difficultyBadge,
                    { backgroundColor: getDifficultyColor(lesson.difficulty) },
                  ]}
                >
                  {lesson.difficulty}
                </Text>
                <Text style={styles.duration}>⏱️ {lesson.estimatedDuration} min</Text>
                <Text style={styles.xpReward}>+{lesson.xpReward} XP</Text>
              </View>
            </View>
            <View style={styles.statusIcon}>
              {isCompleted ? (
                <Text style={styles.completedBadge}>✓</Text>
              ) : (
                <Text style={styles.lockIcon}>→</Text>
              )}
            </View>
          </View>

          {expandedLesson === lesson.id && (
            <View style={styles.expandedContent}>
              <Text style={styles.description}>{lesson.description}</Text>
              <View style={styles.contentPreview}>
                <Text style={styles.previewTitle}>Content Topics:</Text>
                {lesson.content.map((item, idx) => (
                  <View key={idx} style={styles.contentItem}>
                    <Text style={styles.contentType}>{item.type}</Text>
                    <Text style={styles.contentTitle}>{item.title}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity
                style={styles.startButton}
                onPress={() => handleLessonPress(lesson)}
              >
                <Text style={styles.startButtonText}>
                  {isCompleted ? 'Review Lesson' : 'Start Lesson'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.containerWrapper}>
      <View style={styles.container}>
        <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lessons</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.lessonsList} showsVerticalScrollIndicator={false}>
        <View style={styles.progressOverview}>
          <Text style={styles.overviewTitle}>Your Progress</Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(lessonProgress.filter((p) => p.completed).length / LESSONS.length) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {lessonProgress.filter((p) => p.completed).length} of {LESSONS.length} lessons completed
          </Text>
        </View>

        {LESSONS.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} />
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>
      </View>
      <BottomNavigation activeRoute="/lessons" />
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
  lessonsList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  progressOverview: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  overviewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00D4FF',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  lessonCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lessonNumberContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF6B9D',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  lessonNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  difficultyBadge: {
    fontSize: 11,
    color: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  duration: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  xpReward: {
    fontSize: 12,
    color: '#00D4FF',
    fontWeight: '600',
  },
  statusIcon: {
    marginLeft: 8,
  },
  completedBadge: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: '700',
  },
  lockIcon: {
    fontSize: 18,
    color: '#00D4FF',
    fontWeight: '700',
  },
  expandedContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 21,
    marginBottom: 16,
  },
  contentPreview: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  contentItem: {
    marginBottom: 8,
  },
  contentType: {
    fontSize: 11,
    color: '#00D4FF',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  contentTitle: {
    fontSize: 13,
    color: '#333',
    marginTop: 2,
    fontWeight: '500',
  },
  startButton: {
    backgroundColor: '#FF6B9D',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});

export default LessonsScreen;
