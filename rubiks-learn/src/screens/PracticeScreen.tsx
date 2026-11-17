import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Animated,
} from 'react-native';
import { router } from 'expo-router';
import RubiksCube3DAdvanced from '@/components/RubiksCube3DAdvanced';
import useGameStore from '@/store/gameStore';
import BottomNavigation from '@/components/BottomNavigation';

// ─── Design tokens ────────────────────────────────────────────────────
const DUO_GREEN = '#58CC02';
const DUO_GREEN_DARK = '#4CAF00';
const DUO_BLUE = '#1CB0F6';
const DUO_ORANGE = '#FF9600';
const DUO_RED = '#FF4B4B';
const DUO_GOLD = '#FFD900';
const BG_DARK = '#131F24';
const BG_CARD = '#1F2D38';
const BG_CARD_BORDER = '#2A3F4F';
const TEXT_LIGHT = '#FFFFFF';
const TEXT_MUTED = '#9DA5A8';
// ──────────────────────────────────────────────────────────────────────

interface SolveRecord {
  id: string;
  timeMs: number;
  scramble: string;
  date: string;
}

const FACES = ['U', 'D', 'L', 'R', 'F', 'B'];
const MODIFIERS = ['', "'", '2'];

const isOppositeFace = (f1: string, f2: string) => {
  if ((f1 === 'U' && f2 === 'D') || (f1 === 'D' && f2 === 'U')) return true;
  if ((f1 === 'L' && f2 === 'R') || (f1 === 'R' && f2 === 'L')) return true;
  if ((f1 === 'F' && f2 === 'B') || (f1 === 'B' && f2 === 'F')) return true;
  return false;
};

export const generateWCAScramble = (length: number = 20): string => {
  const recipe: string[] = [];
  let lastFace = '';
  let secondLastFace = '';
  for (let i = 0; i < length; i++) {
    let face = FACES[Math.floor(Math.random() * FACES.length)];
    while (face === lastFace || (face === secondLastFace && isOppositeFace(face, lastFace))) {
      face = FACES[Math.floor(Math.random() * FACES.length)];
    }
    secondLastFace = lastFace;
    lastFace = face;
    recipe.push(`${face}${MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)]}`);
  }
  return recipe.join(' ');
};

export const PracticeScreen: React.FC = () => {
  const { addXP } = useGameStore();
  const [scramble, setScramble] = useState('');
  const [solves, setSolves] = useState<SolveRecord[]>([]);
  const [show3DCube, setShow3DCube] = useState(true);
  const [timeMs, setTimeMs] = useState(0);
  const [timerState, setTimerState] = useState<'idle' | 'ready' | 'running'>('idle');
  const timerRef = useRef<any>(null);
  const startTimeRef = useRef(0);
  const spacePressedRef = useRef(false);

  // Pulse animation for idle timer tap area
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setScramble(generateWCAScramble(20));
  }, []);

  useEffect(() => {
    if (timerState === 'idle') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.04, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [timerState]);

  // Spacebar listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (spacePressedRef.current) return;
      spacePressedRef.current = true;
      if (timerState === 'running') {
        stopTimer();
      } else if (timerState === 'idle') {
        setTimerState('ready');
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      spacePressedRef.current = false;
      if (timerState === 'ready') startTimer();
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
      };
    }
  }, [timerState]);

  const startTimer = () => {
    setTimerState('running');
    setTimeMs(0);
    startTimeRef.current = Date.now();
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeMs(Date.now() - startTimeRef.current);
    }, 10);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const finalTime = Date.now() - startTimeRef.current;
    setTimeMs(finalTime);
    setTimerState('idle');
    setSolves((prev) => [
      {
        id: Date.now().toString(),
        timeMs: finalTime,
        scramble,
        date: new Date().toLocaleTimeString(),
      },
      ...prev,
    ]);
    addXP(15);
    setScramble(generateWCAScramble(20));
  };

  const handleTimerTouch = () => {
    if (timerState === 'running') stopTimer();
    else if (timerState === 'idle') startTimer();
  };

  const formatTime = (ms: number) => {
    if (ms === 0) return '0.00';
    const totalSec = ms / 1000;
    if (totalSec < 60) return totalSec.toFixed(2);
    const mins = Math.floor(totalSec / 60);
    const secs = (totalSec % 60).toFixed(2);
    return `${mins}:${secs.padStart(5, '0')}`;
  };

  const validSolves = solves;
  const bestTime = validSolves.length > 0 ? Math.min(...validSolves.map((s) => s.timeMs)) : null;
  const sessionMean =
    validSolves.length > 0
      ? validSolves.reduce((acc, s) => acc + s.timeMs, 0) / validSolves.length
      : null;

  const calculateAoN = (n: number) => {
    if (validSolves.length < n) return '-';
    const last = validSolves.slice(0, n).map((s) => s.timeMs).sort((a, b) => a - b);
    const trimmed = last.slice(1, n - 1);
    return formatTime(trimmed.reduce((a, b) => a + b, 0) / trimmed.length);
  };

  const timerColor =
    timerState === 'ready' ? DUO_GREEN :
    timerState === 'running' ? TEXT_LIGHT :
    TEXT_LIGHT;

  return (
    <View style={styles.root}>
      {/* ── Top Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { if (router.canGoBack()) router.back(); else router.replace('/learn'); }} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerSub}>SPEED TIMER</Text>
          <Text style={styles.headerTitle}>Practice Mode</Text>
        </View>
        <TouchableOpacity
          style={[styles.toggleCubeBtn, show3DCube && styles.toggleCubeBtnActive]}
          onPress={() => setShow3DCube(!show3DCube)}
        >
          <Text style={styles.toggleCubeBtnText}>{show3DCube ? '🧊 3D' : '📊'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {/* ── Left: Solve History ── */}
        <View style={styles.sidebar}>
          <Text style={styles.sidebarTitle}>SESSION</Text>

          {/* Stats summary */}
          <View style={styles.statsBox}>
            <View style={styles.statRow}>
              <Text style={styles.statRowLabel}>Best</Text>
              <Text style={[styles.statRowValue, { color: DUO_GREEN }]}>
                {bestTime ? formatTime(bestTime) : '-'}
              </Text>
            </View>
            <View style={[styles.statRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.statRowLabel}>Mean</Text>
              <Text style={[styles.statRowValue, { color: DUO_BLUE }]}>
                {sessionMean ? formatTime(sessionMean) : '-'}
              </Text>
            </View>
          </View>

          {/* ao5 / ao12 */}
          <View style={styles.averageRow}>
            <View style={styles.aoChip}>
              <Text style={styles.aoLabel}>ao5</Text>
              <Text style={styles.aoValue}>{calculateAoN(5)}</Text>
            </View>
            <View style={styles.aoChip}>
              <Text style={styles.aoLabel}>ao12</Text>
              <Text style={styles.aoValue}>{calculateAoN(12)}</Text>
            </View>
          </View>

          {/* Solve count */}
          <View style={styles.solveCountRow}>
            <Text style={styles.solveCountText}>
              {solves.length} solve{solves.length !== 1 ? 's' : ''}
            </Text>
            {solves.length > 0 && (
              <TouchableOpacity onPress={() => setSolves([])}>
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Solve list */}
          <ScrollView style={styles.solveList} showsVerticalScrollIndicator={false}>
            {solves.length === 0 ? (
              <Text style={styles.noSolvesText}>No solves yet</Text>
            ) : (
              solves.map((solve, index) => (
                <View key={solve.id} style={styles.solveItem}>
                  <Text style={styles.solveNum}>{solves.length - index}</Text>
                  <Text style={[styles.solveTime, { color: solve.timeMs === bestTime ? DUO_GREEN : TEXT_LIGHT }]}>
                    {formatTime(solve.timeMs)}
                  </Text>
                  <TouchableOpacity onPress={() => setSolves((prev) => prev.filter((s) => s.id !== solve.id))}>
                    <Text style={styles.solveDelete}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>
        </View>

        {/* ── Right: Timer Arena ── */}
        <View style={styles.arena}>
          {/* Scramble */}
          <View style={styles.scrambleCard}>
            <View style={styles.scrambleTop}>
              <View style={styles.wcaTag}>
                <Text style={styles.wcaTagText}>WCA 3×3</Text>
              </View>
              <TouchableOpacity
                onPress={() => setScramble(generateWCAScramble(20))}
                style={styles.nextScrambleBtn}
              >
                <Text style={styles.nextScrambleText}>↻ New</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Text style={styles.scrambleText}>{scramble}</Text>
            </ScrollView>
          </View>

          {/* Timer display */}
          <Animated.View
            style={[styles.timerArea, { transform: [{ scale: timerState === 'idle' ? pulseAnim : 1 }] }]}
          >
            <TouchableOpacity
              style={styles.timerTouchable}
              onPress={handleTimerTouch}
              activeOpacity={0.9}
            >
              <Text style={[styles.timerDisplay, { color: timerColor }]}>
                {formatTime(timeMs)}
              </Text>

              {timerState === 'idle' && (
                <View style={styles.timerHint}>
                  <Text style={styles.timerHintText}>
                    {solves.length === 0
                      ? 'TAP TO START  •  HOLD SPACE'
                      : '⬤ TAP TO START NEXT SOLVE'}
                  </Text>
                </View>
              )}
              {timerState === 'ready' && (
                <Text style={styles.readyText}>RELEASE SPACE TO GO!</Text>
              )}
              {timerState === 'running' && (
                <Text style={styles.runningHint}>Tap anywhere to STOP</Text>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* 3D Cube */}
          {show3DCube && (
            <View style={styles.cubePanel}>
              <RubiksCube3DAdvanced size={190} interactive={true} autoRotateInitial={false} />
            </View>
          )}
        </View>
      </View>

      <BottomNavigation activeRoute="/practice" />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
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
    color: DUO_BLUE,
    letterSpacing: 1.5,
    marginBottom: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '900', color: TEXT_LIGHT },
  toggleCubeBtn: {
    backgroundColor: BG_CARD,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  toggleCubeBtnActive: {
    borderColor: DUO_BLUE,
    backgroundColor: 'rgba(28,176,246,0.12)',
  },
  toggleCubeBtnText: { fontSize: 13, fontWeight: '800', color: TEXT_LIGHT },

  // ── Body layout ──
  body: { flex: 1, flexDirection: 'row' },

  // ── Sidebar ──
  sidebar: {
    width: 180,
    backgroundColor: BG_CARD,
    borderRightWidth: 1,
    borderRightColor: BG_CARD_BORDER,
    padding: 12,
  },
  sidebarTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: DUO_BLUE,
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  statsBox: {
    backgroundColor: BG_DARK,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  statRowLabel: { fontSize: 12, color: TEXT_MUTED, fontWeight: '700' },
  statRowValue: { fontSize: 14, fontWeight: '900' },
  averageRow: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  aoChip: {
    flex: 1,
    backgroundColor: BG_DARK,
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  aoLabel: { fontSize: 9, color: TEXT_MUTED, fontWeight: '800', letterSpacing: 0.5 },
  aoValue: { fontSize: 13, fontWeight: '900', color: TEXT_LIGHT, marginTop: 2 },
  solveCountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  solveCountText: { fontSize: 11, color: TEXT_MUTED, fontWeight: '700' },
  clearText: { fontSize: 11, color: DUO_RED, fontWeight: '800' },
  solveList: { flex: 1 },
  noSolvesText: {
    fontSize: 11,
    color: TEXT_MUTED,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
  solveItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  solveNum: { fontSize: 11, color: TEXT_MUTED, fontWeight: '700', width: 20 },
  solveTime: { fontSize: 14, fontWeight: '900', flex: 1, fontFamily: Platform.OS === 'web' ? 'monospace' : undefined },
  solveDelete: { fontSize: 14, color: TEXT_MUTED, paddingHorizontal: 4 },

  // ── Arena ──
  arena: { flex: 1, flexDirection: 'column' },

  // ── Scramble ──
  scrambleCard: {
    backgroundColor: BG_CARD,
    borderBottomWidth: 1,
    borderBottomColor: BG_CARD_BORDER,
    padding: 12,
  },
  scrambleTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  wcaTag: {
    backgroundColor: 'rgba(88,204,2,0.12)',
    borderWidth: 1,
    borderColor: DUO_GREEN,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  wcaTagText: { fontSize: 10, fontWeight: '900', color: DUO_GREEN, letterSpacing: 0.5 },
  nextScrambleBtn: {
    backgroundColor: BG_DARK,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: BG_CARD_BORDER,
  },
  nextScrambleText: { fontSize: 12, fontWeight: '800', color: DUO_BLUE },
  scrambleText: {
    fontSize: 17,
    fontWeight: '900',
    color: TEXT_LIGHT,
    letterSpacing: 1.5,
    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
  },

  // ── Timer ──
  timerArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  timerTouchable: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerDisplay: {
    fontSize: 90,
    fontWeight: '900',
    letterSpacing: -3,
    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
  },
  timerHint: {
    marginTop: 12,
    backgroundColor: 'rgba(88,204,2,0.1)',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(88,204,2,0.3)',
  },
  timerHintText: { fontSize: 12, color: DUO_GREEN, fontWeight: '800', letterSpacing: 0.5 },
  readyText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '900',
    color: DUO_GREEN,
    letterSpacing: 1,
  },
  runningHint: {
    marginTop: 12,
    fontSize: 12,
    color: TEXT_MUTED,
    fontWeight: '700',
  },

  // ── Cube panel ──
  cubePanel: {
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: BG_CARD_BORDER,
    backgroundColor: BG_CARD,
  },
});

export default PracticeScreen;
