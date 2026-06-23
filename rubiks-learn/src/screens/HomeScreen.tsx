import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import useGameStore from '@/store/gameStore';
import RubiksCube3DAdvanced from '@/components/RubiksCube3DAdvanced';
import BottomNavigation from '@/components/BottomNavigation';

const { width } = Dimensions.get('window');

export const HomeScreen: React.FC = () => {
  const { user, userStats } = useGameStore();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleStartLesson = () => {
    router.push('/lessons');
  };

  const handlePractice = () => {
    router.push('/practice');
  };

  const handleProfile = () => {
    router.push('/profile');
  };

  return (
    <View style={styles.containerWrapper}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>
            {user ? `Welcome back, ${user.username}!` : 'Welcome to Rubik\'s Learn'}
          </Text>
          <Text style={styles.subheading}>Master the cube one layer at a time</Text>
        </View>

        {/* Quick Stats */}
        {user && (
          <View style={styles.statsContainer}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{user.level}</Text>
              <Text style={styles.statLabel}>Level</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{user.streak}</Text>
              <Text style={styles.statLabel}>Streak 🔥</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{Math.floor(user.totalXP / 100)}</Text>
              <Text style={styles.statLabel}>XP (x100)</Text>
            </View>
          </View>
        )}
      </Animated.View>

      {/* 3D Cube Display */}
      <View style={styles.cubeSection}>
        <RubiksCube3DAdvanced size={200} interactive={false} />
      </View>

      {/* Main CTA Buttons */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.primaryButton, styles.lessonButton]}
          activeOpacity={0.8}
          onPress={handleStartLesson}
        >
          <Text style={styles.buttonIcon}>📚</Text>
          <Text style={styles.primaryButtonText}>Start Lesson</Text>
          <Text style={styles.buttonSubtext}>Learn step by step</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.primaryButton, styles.practiceButton]}
          activeOpacity={0.8}
          onPress={handlePractice}
        >
          <Text style={styles.buttonIcon}>⏱️</Text>
          <Text style={styles.primaryButtonText}>Practice</Text>
          <Text style={styles.buttonSubtext}>Solve and improve</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.primaryButton, styles.profileButton]}
          activeOpacity={0.8}
          onPress={handleProfile}
        >
          <Text style={styles.buttonIcon}>👤</Text>
          <Text style={styles.primaryButtonText}>My Profile</Text>
          <Text style={styles.buttonSubtext}>View progress</Text>
        </TouchableOpacity>
      </View>

      {/* Daily Challenge */}
      <View style={styles.challengeSection}>
        <Text style={styles.sectionTitle}>Daily Challenge</Text>
        <View style={styles.challengeCard}>
          <View style={styles.challengeHeader}>
            <Text style={styles.challengeTitle}>Master the Yellow Cross!</Text>
            <Text style={styles.challengeReward}>+50 XP</Text>
          </View>
          <Text style={styles.challengeDescription}>
            Complete Lesson 5 to unlock today's bonus challenge
          </Text>
          <TouchableOpacity style={styles.challengeButton}>
            <Text style={styles.challengeButtonText}>View Challenge</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Tips */}
      <View style={styles.tipsSection}>
        <Text style={styles.sectionTitle}>Quick Tip</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={styles.tipText}>
            Start with the white cross if you're a beginner. It's the foundation of the layer-by-layer method!
          </Text>
        </View>
      </View>

      {/* Footer spacing */}
      <View style={{ height: 40 }} />
    </ScrollView>
    <BottomNavigation activeRoute="/" />
    </View>
  );
};

const styles = StyleSheet.create({
  containerWrapper: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    backgroundColor: '#f8f9fa',
    paddingTop: 0,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerContent: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subheading: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FF6B9D',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  cubeSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  buttonsContainer: {
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 32,
  },
  primaryButton: {
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  lessonButton: {
    backgroundColor: '#FF6B9D',
  },
  practiceButton: {
    backgroundColor: '#00D4FF',
  },
  profileButton: {
    backgroundColor: '#FFB84D',
  },
  buttonIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  buttonSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
    marginLeft: 44,
  },
  challengeSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  challengeCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B9D',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
  },
  challengeReward: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00D4FF',
  },
  challengeDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  challengeButton: {
    backgroundColor: '#FF6B9D',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  challengeButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  tipsSection: {
    paddingHorizontal: 20,
  },
  tipCard: {
    backgroundColor: '#E8F5FF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tipIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#0066CC',
    lineHeight: 21,
    fontWeight: '500',
  },
});

export default HomeScreen;
