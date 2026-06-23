import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import RubiksCube3DAdvanced from '@/components/RubiksCube3DAdvanced';
import useGameStore from '@/store/gameStore';
import BottomNavigation from '@/components/BottomNavigation';

export const PracticeScreen: React.FC = () => {
  const { addXP } = useGameStore();
  const [gameState, setGameState] = useState<'menu' | 'solving' | 'finished'>('menu');
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive) {
      interval = setInterval(() => {
        setTime((t) => t + 1);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const handleStartPractice = () => {
    setGameState('solving');
    setTime(0);
    setMoves(0);
    setTimerActive(true);

    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const handleFinish = () => {
    setTimerActive(false);
    setGameState('finished');

    // Award XP based on performance
    const xpEarned = Math.max(50, 200 - Math.floor(time / 10) - moves);
    addXP(xpEarned);
  };

  const handleReset = () => {
    setGameState('menu');
    setTime(0);
    setMoves(0);
    setTimerActive(false);
  };

  const formatTime = (centiseconds: number) => {
    const minutes = Math.floor(centiseconds / 6000);
    const seconds = Math.floor((centiseconds % 6000) / 100);
    const ms = centiseconds % 100;
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  if (gameState === 'menu') {
    return (
      <View style={styles.containerWrapper}>
        <View style={styles.container}>
          <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Practice</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Practice Modes</Text>

            <TouchableOpacity
              style={styles.modeCard}
              onPress={handleStartPractice}
              activeOpacity={0.7}
            >
              <Text style={styles.modeIcon}>🎲</Text>
              <View style={styles.modeContent}>
                <Text style={styles.modeName}>Timed Solve</Text>
                <Text style={styles.modeDescription}>Solve the scrambled cube as fast as you can</Text>
              </View>
              <Text style={styles.modeArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.modeCard, styles.modeCardDisabled]} activeOpacity={0.5}>
              <Text style={styles.modeIcon}>🏆</Text>
              <View style={styles.modeContent}>
                <Text style={styles.modeName}>Challenge</Text>
                <Text style={styles.modeDescription}>Beat today&apos;s challenge</Text>
              </View>
              <Text style={styles.comingSoon}>Soon</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.modeCard, styles.modeCardDisabled]} activeOpacity={0.5}>
              <Text style={styles.modeIcon}>📊</Text>
              <View style={styles.modeContent}>
                <Text style={styles.modeName}>Statistics</Text>
                <Text style={styles.modeDescription}>View your solve statistics</Text>
              </View>
              <Text style={styles.comingSoon}>Soon</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tips</Text>
            <View style={styles.tipContainer}>
              <Text style={styles.tipText}>💡 Focus on the layer-by-layer method first</Text>
              <Text style={styles.tipText}>💡 Practice finger tricks to improve speed</Text>
              <Text style={styles.tipText}>💡 Use look-ahead to plan your next moves</Text>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
        </View>
        <BottomNavigation activeRoute="/practice" />
      </View>
    );
  }

  if (gameState === 'solving') {
    return (
      <View style={styles.container}>
        <View style={styles.solvingHeader}>
          <Text style={styles.timerText}>{formatTime(time)}</Text>
          <Text style={styles.movesText}>{moves} moves</Text>
        </View>

        <Animated.View
          style={[
            styles.cubeContainer,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <RubiksCube3DAdvanced size={240} interactive={true} />
        </Animated.View>

        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={styles.moveButton}
            onPress={() => setMoves(moves + 1)}
            activeOpacity={0.8}
          >
            <Text style={styles.moveButtonText}>Move +</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.moveButton, styles.finishButton]}
            onPress={handleFinish}
            activeOpacity={0.8}
          >
            <Text style={styles.moveButtonText}>Finish</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Finished state
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.finishedContent} showsVerticalScrollIndicator={false}>
        <View style={styles.finishedCard}>
          <Text style={styles.finishedEmoji}>🎉</Text>
          <Text style={styles.finishedTitle}>Practice Complete!</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statBoxLabel}>Time</Text>
              <Text style={styles.statBoxValue}>{formatTime(time)}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statBoxLabel}>Moves</Text>
              <Text style={styles.statBoxValue}>{moves}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statBoxLabel}>Efficiency</Text>
              <Text style={styles.statBoxValue}>{Math.round(moves / (time / 100 || 1))}</Text>
            </View>
          </View>

          <View style={styles.xpRewardBox}>
            <Text style={styles.xpRewardText}>⭐ +{Math.max(50, 200 - Math.floor(time / 10) - moves)} XP</Text>
          </View>

          <TouchableOpacity
            style={styles.playAgainButton}
            onPress={handleReset}
            activeOpacity={0.8}
          >
            <Text style={styles.playAgainText}>Play Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backHomeButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backHomeText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  modeCardDisabled: {
    opacity: 0.6,
  },
  modeIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  modeContent: {
    flex: 1,
  },
  modeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  modeDescription: {
    fontSize: 13,
    color: '#666',
  },
  modeArrow: {
    fontSize: 20,
    color: '#00D4FF',
  },
  comingSoon: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  tipContainer: {
    backgroundColor: '#E8F5FF',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  tipText: {
    fontSize: 13,
    color: '#0066CC',
    lineHeight: 20,
    fontWeight: '500',
  },
  solvingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  timerText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FF6B9D',
  },
  movesText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#00D4FF',
  },
  cubeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  controlsContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  moveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#00D4FF',
    alignItems: 'center',
  },
  finishButton: {
    backgroundColor: '#FF6B9D',
  },
  moveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  finishedContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  finishedCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
    width: '100%',
  },
  finishedEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  finishedTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  statBoxLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    marginBottom: 4,
  },
  statBoxValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF6B9D',
  },
  xpRewardBox: {
    width: '100%',
    backgroundColor: '#FFF5FA',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  xpRewardText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF6B9D',
  },
  playAgainButton: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#FF6B9D',
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  playAgainText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  backHomeButton: {
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#E8E8E8',
    borderRadius: 12,
    alignItems: 'center',
  },
  backHomeText: {
    color: '#666',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default PracticeScreen;
