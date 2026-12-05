import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Animated,
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import SharedLayout from '@/components/SharedLayout';
import useGameStore from '@/store/gameStore';

// ─── Design Tokens (Duolingo Dark Theme) ──────────────────────────────
const DUO_BG = '#131F24';
const DUO_CARD = '#1F2D38';
const DUO_CARD_BORDER = '#2A3F4F';
const DUO_GREEN = '#58CC02';
const DUO_GREEN_DARK = '#46A302';
const DUO_BLUE = '#1CB0F6';
const DUO_ORANGE = '#FF9600';
const DUO_RED = '#FF4B4B';
const DUO_GOLD = '#FFC800';
const DUO_TEXT = '#FFFFFF';
const DUO_TEXT_MUTED = '#8B9EA8';

export type WCACubeType = '2x2' | '3x3' | '4x4' | '5x5';

export interface WCACubeConfig {
  id: WCACubeType;
  name: string;
  badge: string;
  icon: string;
  color: string;
  movesHint: string;
}

export const WCA_CUBES: Record<WCACubeType, WCACubeConfig> = {
  '2x2': {
    id: '2x2',
    name: '2×2×2',
    badge: '2×2',
    icon: '🧊',
    color: '#1CB0F6',
    movesHint: '11 bước U, R, F',
  },
  '3x3': {
    id: '3x3',
    name: '3×3×3',
    badge: '3×3',
    icon: '⚡',
    color: '#58CC02',
    movesHint: '21 bước WCA chuẩn',
  },
  '4x4': {
    id: '4x4',
    name: '4×4×4',
    badge: '4×4',
    icon: '🔥',
    color: '#FFC800',
    movesHint: '42 bước cả lớp đôi (w)',
  },
  '5x5': {
    id: '5x5',
    name: '5×5×5',
    badge: '5×5',
    icon: '👑',
    color: '#FF4B4B',
    movesHint: '60 bước WCA chuyên nghiệp',
  },
};

export interface SolveRecord {
  id: string;
  cubeType: WCACubeType;
  timeMs: number;
  scramble: string;
  penalty: 'none' | '+2' | 'DNF';
  date: string;
}

// ─── WCA Scramble Generators (2x2 to 5x5) ───────────────────────────
export const generateWCAScrambleForCube = (type: WCACubeType): string => {
  if (type === '2x2') {
    const faces = ['U', 'R', 'F'];
    const mods = ['', "'", '2'];
    const res: string[] = [];
    let last = '';
    for (let i = 0; i < 11; i++) {
      let f = faces[Math.floor(Math.random() * faces.length)];
      while (f === last) f = faces[Math.floor(Math.random() * faces.length)];
      last = f;
      res.push(`${f}${mods[Math.floor(Math.random() * mods.length)]}`);
    }
    return res.join(' ');
  }

  if (type === '4x4') {
    const faces = ['U', 'D', 'L', 'R', 'F', 'B', 'Uw', 'Rw', 'Fw'];
    const mods = ['', "'", '2'];
    const res: string[] = [];
    let last = '';
    for (let i = 0; i < 42; i++) {
      let f = faces[Math.floor(Math.random() * faces.length)];
      while (f === last || (last.startsWith(f[0]) && f.length === last.length)) {
        f = faces[Math.floor(Math.random() * faces.length)];
      }
      last = f;
      res.push(`${f}${mods[Math.floor(Math.random() * mods.length)]}`);
    }
    return res.join(' ');
  }

  if (type === '5x5') {
    const faces = ['U', 'D', 'L', 'R', 'F', 'B', 'Uw', 'Dw', 'Rw', 'Lw', 'Fw', 'Bw'];
    const mods = ['', "'", '2'];
    const res: string[] = [];
    let last = '';
    for (let i = 0; i < 60; i++) {
      let f = faces[Math.floor(Math.random() * faces.length)];
      while (f === last || (last.startsWith(f[0]) && f.length === last.length)) {
        f = faces[Math.floor(Math.random() * faces.length)];
      }
      last = f;
      res.push(`${f}${mods[Math.floor(Math.random() * mods.length)]}`);
    }
    return res.join(' ');
  }

  // Default: 3x3
  const faces = ['U', 'D', 'L', 'R', 'F', 'B'];
  const mods = ['', "'", '2'];
  const opp: Record<string, string> = { U: 'D', D: 'U', L: 'R', R: 'L', F: 'B', B: 'F' };
  const res: string[] = [];
  let last = '', secondLast = '';
  for (let i = 0; i < 21; i++) {
    let f = faces[Math.floor(Math.random() * faces.length)];
    while (f === last || (f === secondLast && opp[f] === last)) {
      f = faces[Math.floor(Math.random() * faces.length)];
    }
    secondLast = last;
    last = f;
    res.push(`${f}${mods[Math.floor(Math.random() * mods.length)]}`);
  }
  return res.join(' ');
};

export const generateWCAScramble = (length: number = 21): string => {
  return generateWCAScrambleForCube('3x3');
};

export default function TimerScreen() {
  const { addXP } = useGameStore();

  // WCA Cube Selection (1x1 to 5x5)
  const [selectedCube, setSelectedCube] = useState<WCACubeType>('3x3');

  // Settings
  const [useInspection, setUseInspection] = useState(true);

  // Scramble
  const [scramble, setScramble] = useState('');
  const [copied, setCopied] = useState(false);

  // Solves History with localStorage Persistence
  const [solves, setSolves] = useState<SolveRecord[]>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem('rubiks_timer_solves');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            return parsed.map((s: any) => ({
              ...s,
              cubeType: s.cubeType || '3x3',
            }));
          }
        }
      } catch (e) {
        console.warn('Failed to load solves from localStorage', e);
      }
    }
    return [];
  });

  // Sync Solves to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem('rubiks_timer_solves', JSON.stringify(solves));
      } catch (e) {
        console.warn('Failed to save solves to localStorage', e);
      }
    }
  }, [solves]);

  // Timer State Machine
  // 'idle' -> 'holding' -> 'ready' -> 'running' -> 'stopped'
  // Or with inspection: 'idle' -> 'inspecting' -> 'holding' -> 'ready' -> 'running' -> 'stopped'
  const [timerState, setTimerState] = useState<
    'idle' | 'inspecting' | 'holding' | 'ready' | 'running' | 'stopped'
  >('idle');

  const [timeMs, setTimeMs] = useState(0);
  const [inspectionTimeLeft, setInspectionTimeLeft] = useState(15);
  const [inspectionPenalty, setInspectionPenalty] = useState<'none' | '+2' | 'DNF'>('none');
  const [bonusXpToast, setBonusXpToast] = useState<string | null>(null);

  // References
  const timerIntervalRef = useRef<any>(null);
  const inspectionIntervalRef = useRef<any>(null);
  const holdTimeoutRef = useRef<any>(null);
  const startTimeRef = useRef(0);
  const isSpaceHeldRef = useRef(false);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Initialize Scramble on mount and cube change
  useEffect(() => {
    setScramble(generateWCAScrambleForCube(selectedCube));
  }, [selectedCube]);

  const handleSelectCube = (type: WCACubeType) => {
    setSelectedCube(type);
    setScramble(generateWCAScrambleForCube(type));
  };

  // Idle pulse animation
  useEffect(() => {
    if (timerState === 'idle') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.03, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [timerState]);

  // ── Keyboard (Spacebar) Listener for Web ───────────────────────────
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();

      if (timerState === 'running') {
        stopSolvingTimer();
        return;
      }

      if (isSpaceHeldRef.current) return;
      isSpaceHeldRef.current = true;

      handleHoldStart();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      isSpaceHeldRef.current = false;

      handleHoldRelease();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [timerState, useInspection, inspectionTimeLeft, inspectionPenalty]);

  // ── Hold to Ready Logic ───────────────────────────────────────────
  const handleHoldStart = () => {
    if (timerState === 'running') {
      stopSolvingTimer();
      return;
    }

    if (timerState === 'idle') {
      if (useInspection) {
        // Start 15-second inspection countdown
        startInspection();
      } else {
        // No inspection: start holding to get ready
        setTimerState('holding');
        holdTimeoutRef.current = setTimeout(() => {
          setTimerState('ready');
        }, 300); // 300ms hold requirement
      }
    } else if (timerState === 'inspecting') {
      // During inspection, holding to launch solve
      setTimerState('holding');
      holdTimeoutRef.current = setTimeout(() => {
        setTimerState('ready');
      }, 300);
    }
  };

  const handleHoldRelease = () => {
    if (holdTimeoutRef.current) clearTimeout(holdTimeoutRef.current);

    if (timerState === 'ready') {
      // Successfully held -> start solve timer
      if (inspectionIntervalRef.current) clearInterval(inspectionIntervalRef.current);
      startSolvingTimer();
    } else if (timerState === 'holding') {
      // Released too early
      if (useInspection) {
        setTimerState('inspecting');
      } else {
        setTimerState('idle');
      }
    }
  };

  // ── Inspection Countdown ──────────────────────────────────────────
  const startInspection = () => {
    setTimerState('inspecting');
    setInspectionTimeLeft(15);
    setInspectionPenalty('none');

    const inspectStart = Date.now();
    if (inspectionIntervalRef.current) clearInterval(inspectionIntervalRef.current);

    inspectionIntervalRef.current = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - inspectStart) / 1000);
      const remaining = 15 - elapsedSeconds;

      if (remaining <= -2) {
        // > 17 seconds: DNF
        setInspectionPenalty('DNF');
        setInspectionTimeLeft(remaining);
      } else if (remaining <= 0) {
        // 15 - 17 seconds: +2 penalty
        setInspectionPenalty('+2');
        setInspectionTimeLeft(remaining);
      } else {
        setInspectionPenalty('none');
        setInspectionTimeLeft(remaining);
      }
    }, 200);
  };

  // ── Solve Timer Start / Stop ──────────────────────────────────────
  const startSolvingTimer = () => {
    setTimerState('running');
    setTimeMs(0);
    startTimeRef.current = Date.now();

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setTimeMs(Date.now() - startTimeRef.current);
    }, 10);
  };

  const stopSolvingTimer = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (inspectionIntervalRef.current) clearInterval(inspectionIntervalRef.current);

    const rawTime = Date.now() - startTimeRef.current;
    let finalTime = rawTime;
    let penalty = inspectionPenalty;

    if (penalty === '+2') {
      finalTime += 2000;
    }

    setTimeMs(finalTime);
    setTimerState('stopped');

    const newSolve: SolveRecord = {
      id: Date.now().toString(),
      cubeType: selectedCube,
      timeMs: finalTime,
      scramble,
      penalty,
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Check for personal best for current cube type from current solves
    const currentValid = solves.filter(
      (s) => s.cubeType === selectedCube && s.penalty !== 'DNF'
    );
    const isPB =
      currentValid.length > 0 &&
      newSolve.penalty !== 'DNF' &&
      currentValid.every((s) => newSolve.timeMs < s.timeMs);

    setSolves((prev) => [newSolve, ...prev]);

    if (isPB) {
      setBonusXpToast(`🎉 KỶ LỤC MỚI (PB) ${WCA_CUBES[selectedCube].badge}! +25 XP`);
      addXP(25);
      setTimeout(() => setBonusXpToast(null), 3500);
    }

    // Default XP for solve
    addXP(15);
    setScramble(generateWCAScrambleForCube(selectedCube));

    // Reset back to idle after short pause
    setTimeout(() => {
      setTimerState('idle');
      setInspectionPenalty('none');
    }, 300);
  };

  // ── Copy Scramble to Clipboard ────────────────────────────────────
  const handleCopyScramble = () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(scramble);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // ── Formatters & Mathematics ──────────────────────────────────────
  const formatTime = (ms: number, penalty: 'none' | '+2' | 'DNF' = 'none') => {
    if (penalty === 'DNF') return 'DNF';
    if (ms === 0) return '0.00';
    const totalSec = ms / 1000;
    if (totalSec < 60) {
      const str = totalSec.toFixed(2);
      return penalty === '+2' ? `${str}+` : str;
    }
    const mins = Math.floor(totalSec / 60);
    const secs = (totalSec % 60).toFixed(2);
    const formatted = `${mins}:${secs.padStart(5, '0')}`;
    return penalty === '+2' ? `${formatted}+` : formatted;
  };

  // Filter solves for current selected cube
  const currentSolves = solves.filter((s) => s.cubeType === selectedCube);
  const validSolves = currentSolves.filter((s) => s.penalty !== 'DNF');
  const bestSolve =
    validSolves.length > 0
      ? validSolves.reduce((prev, curr) => (curr.timeMs < prev.timeMs ? curr : prev))
      : null;

  const sessionMean =
    validSolves.length > 0
      ? validSolves.reduce((acc, s) => acc + s.timeMs, 0) / validSolves.length
      : null;

  // Real WCA Ao5 / Ao12 calculation for current cube
  const calculateWCAAoN = (n: number) => {
    if (currentSolves.length < n) return '-';
    const windowSolves = currentSolves.slice(0, n);
    const dnfCount = windowSolves.filter((s) => s.penalty === 'DNF').length;
    if (dnfCount > 1) return 'DNF';

    // Sort times (DNF is treated as Infinity)
    const sorted = [...windowSolves].sort((a, b) => {
      if (a.penalty === 'DNF') return 1;
      if (b.penalty === 'DNF') return -1;
      return a.timeMs - b.timeMs;
    });

    // Drop best (index 0) and worst (index n - 1)
    const trimmed = sorted.slice(1, n - 1);
    const sum = trimmed.reduce((acc, s) => acc + s.timeMs, 0);
    return formatTime(sum / trimmed.length);
  };

  // Clear session for current cube only
  const handleClearCurrentSession = () => {
    setSolves((prev) => prev.filter((s) => s.cubeType !== selectedCube));
  };

  // Toggle Penalty
  const handleTogglePenalty = (solveId: string, type: '+2' | 'DNF') => {
    setSolves((prev) =>
      prev.map((s) => {
        if (s.id !== solveId) return s;
        if (s.penalty === type) {
          // Revert to none
          return {
            ...s,
            penalty: 'none',
            timeMs: type === '+2' ? s.timeMs - 2000 : s.timeMs,
          };
        } else {
          // Apply penalty
          const wasPlusTwo = s.penalty === '+2';
          const baseTime = wasPlusTwo ? s.timeMs - 2000 : s.timeMs;
          return {
            ...s,
            penalty: type,
            timeMs: type === '+2' ? baseTime + 2000 : baseTime,
          };
        }
      })
    );
  };

  // Timer Colors by State
  const getTimerDisplayColor = () => {
    if (timerState === 'ready') return DUO_GREEN;
    if (timerState === 'holding') return DUO_ORANGE;
    if (timerState === 'inspecting') {
      if (inspectionTimeLeft <= 0) return DUO_RED;
      if (inspectionTimeLeft <= 3) return DUO_RED;
      if (inspectionTimeLeft <= 8) return DUO_ORANGE;
      return DUO_BLUE;
    }
    return DUO_TEXT;
  };

  return (
    <SharedLayout>
      <View style={styles.root}>
        {/* ── Top Bar Controls ── */}
        <View style={styles.topControlBar}>
          <View style={styles.topLeft}>
            <View style={styles.cubeSelectorGroup}>
              {(['2x2', '3x3', '4x4', '5x5'] as WCACubeType[]).map((type) => {
                const config = WCA_CUBES[type];
                const isSelected = selectedCube === type;
                return (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.cubeSelectBtn,
                      isSelected && [
                        styles.cubeSelectBtnActive,
                        {
                          borderColor: config.color,
                          borderBottomColor: config.color,
                          backgroundColor: `${config.color}1A`,
                        },
                      ],
                    ]}
                    onPress={() => handleSelectCube(type)}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.cubeSelectBtnIcon}>{config.icon}</Text>
                    <Text
                      style={[
                        styles.cubeSelectBtnText,
                        isSelected && [styles.cubeSelectBtnTextActive, { color: config.color }],
                      ]}
                    >
                      {config.badge}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.gymNavBtn}
              onPress={() => router.push('/practice')}
              activeOpacity={0.8}
            >
              <Text style={styles.gymNavBtnText}>🏋️ ALGO GYM</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.topRight}>
            <View style={styles.settingToggle}>
              <Text style={styles.settingToggleLabel}>Quan Sát 15s</Text>
              <Switch
                value={useInspection}
                onValueChange={setUseInspection}
                trackColor={{ true: DUO_GREEN, false: DUO_CARD_BORDER }}
                thumbColor={DUO_TEXT}
              />
            </View>
          </View>
        </View>

        {/* ── PB Celebration Toast ── */}
        {bonusXpToast && (
          <View style={styles.pbToast}>
            <Text style={styles.pbToastText}>{bonusXpToast}</Text>
          </View>
        )}

        {/* ── Scramble Banner ── */}
        <View style={styles.scrambleCard}>
          <View style={styles.scrambleActionRow}>
            <View style={styles.scrambleTitleRow}>
              <View
                style={[
                  styles.activeCubeTag,
                  {
                    borderColor: WCA_CUBES[selectedCube].color,
                    backgroundColor: `${WCA_CUBES[selectedCube].color}1F`,
                  },
                ]}
              >
                <Text style={[styles.activeCubeTagText, { color: WCA_CUBES[selectedCube].color }]}>
                  {WCA_CUBES[selectedCube].badge}
                </Text>
              </View>
              <Text style={styles.scrambleHeading}>
                {WCA_CUBES[selectedCube].name.toUpperCase()} SCRAMBLE
              </Text>
              <Text style={styles.scrambleHintMeta}>
                ({WCA_CUBES[selectedCube].movesHint})
              </Text>
            </View>

            <View style={styles.scrambleBtnGroup}>
              <TouchableOpacity
                style={styles.scrambleBtn}
                onPress={handleCopyScramble}
                activeOpacity={0.7}
              >
                <Text style={styles.scrambleBtnText}>
                  {copied ? '✓ ĐÃ CHÉP' : '📋 SAO CHÉP'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.scrambleBtn, styles.scrambleBtnPrimary]}
                onPress={() => setScramble(generateWCAScrambleForCube(selectedCube))}
                activeOpacity={0.7}
              >
                <Text style={[styles.scrambleBtnText, { color: DUO_GREEN }]}>
                  ↻ ĐỔI SCRAMBLE
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text
            style={[
              styles.scrambleString,
              selectedCube === '5x5' && styles.scrambleString5x5,
              selectedCube === '4x4' && styles.scrambleString4x4,
            ]}
          >
            {scramble}
          </Text>
        </View>

        {/* ── Main Arena: Solves Sidebar + Giant Timer ── */}
        <View style={styles.arenaRow}>
          {/* ── Left: Session Solves & Averages ── */}
          <View style={styles.sidebarCard}>
            <View style={styles.sidebarHeader}>
              <View style={styles.sidebarTitleRow}>
                <View
                  style={[
                    styles.sidebarCubeBadge,
                    {
                      borderColor: WCA_CUBES[selectedCube].color,
                      backgroundColor: `${WCA_CUBES[selectedCube].color}1A`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.sidebarCubeBadgeText,
                      { color: WCA_CUBES[selectedCube].color },
                    ]}
                  >
                    {WCA_CUBES[selectedCube].badge}
                  </Text>
                </View>
                <Text style={styles.sidebarTitle}>PHIÊN GIẢI</Text>
              </View>
              <Text style={styles.sidebarCount}>
                {currentSolves.length} lần giải
              </Text>
            </View>

            {/* Quick Stat Tiles */}
            <View style={styles.statTilesGrid}>
              <View style={styles.statTile}>
                <Text style={styles.statTileLabel}>KỶ LỤC (PB)</Text>
                <Text style={[styles.statTileValue, { color: DUO_GREEN }]}>
                  {bestSolve ? formatTime(bestSolve.timeMs, bestSolve.penalty) : '-'}
                </Text>
              </View>

              <View style={styles.statTile}>
                <Text style={styles.statTileLabel}>TRUNG BÌNH</Text>
                <Text style={[styles.statTileValue, { color: DUO_BLUE }]}>
                  {sessionMean ? formatTime(sessionMean) : '-'}
                </Text>
              </View>

              <View style={styles.statTile}>
                <Text style={styles.statTileLabel}>Ao5 (WCA)</Text>
                <Text style={[styles.statTileValue, { color: DUO_GOLD }]}>
                  {calculateWCAAoN(5)}
                </Text>
              </View>

              <View style={styles.statTile}>
                <Text style={styles.statTileLabel}>Ao12 (WCA)</Text>
                <Text style={[styles.statTileValue, { color: DUO_ORANGE }]}>
                  {calculateWCAAoN(12)}
                </Text>
              </View>
            </View>

            {/* Clear Session Button */}
            {currentSolves.length > 0 && (
              <TouchableOpacity
                style={styles.clearBtn}
                onPress={handleClearCurrentSession}
                activeOpacity={0.7}
              >
                <Text style={styles.clearBtnText}>
                  🗑️ Xóa Lịch Sử {WCA_CUBES[selectedCube].badge}
                </Text>
              </TouchableOpacity>
            )}

            {/* Solves List */}
            <ScrollView style={styles.solvesScroll} showsVerticalScrollIndicator={false}>
              {currentSolves.length === 0 ? (
                <View style={styles.emptySolvesWrap}>
                  <Text style={styles.emptySolvesEmoji}>{WCA_CUBES[selectedCube].icon}</Text>
                  <Text style={styles.emptySolvesText}>
                    Chưa có lần giải nào cho {WCA_CUBES[selectedCube].name}.{'\n'}Nhấn giữ SPACE để bắt đầu!
                  </Text>
                </View>
              ) : (
                currentSolves.map((s, idx) => {
                  const isCurrentPB = bestSolve?.id === s.id && s.penalty !== 'DNF';
                  return (
                    <View key={s.id} style={styles.solveRow}>
                      <Text style={styles.solveIdx}>{currentSolves.length - idx}.</Text>

                      <View style={styles.solveTimeBlock}>
                        <Text
                          style={[
                            styles.solveTimeVal,
                            isCurrentPB && { color: DUO_GREEN },
                            s.penalty === 'DNF' && { color: DUO_RED },
                          ]}
                        >
                          {formatTime(s.timeMs, s.penalty)}
                        </Text>
                        {isCurrentPB && <Text style={styles.pbTag}>PB</Text>}
                      </View>

                      {/* Penalty Action Badges */}
                      <View style={styles.solveActions}>
                        <TouchableOpacity
                          style={[
                            styles.penaltyBadge,
                            s.penalty === '+2' && styles.penaltyBadgeActive,
                          ]}
                          onPress={() => handleTogglePenalty(s.id, '+2')}
                        >
                          <Text
                            style={[
                              styles.penaltyBadgeText,
                              s.penalty === '+2' && { color: DUO_ORANGE },
                            ]}
                          >
                            +2
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.penaltyBadge,
                            s.penalty === 'DNF' && styles.penaltyBadgeActive,
                          ]}
                          onPress={() => handleTogglePenalty(s.id, 'DNF')}
                        >
                          <Text
                            style={[
                              styles.penaltyBadgeText,
                              s.penalty === 'DNF' && { color: DUO_RED },
                            ]}
                          >
                            DNF
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.deleteSolveBtn}
                          onPress={() => setSolves((prev) => prev.filter((item) => item.id !== s.id))}
                        >
                          <Text style={styles.deleteSolveText}>✕</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
          </View>

          {/* ── Right: Giant Interactive Timer Arena ── */}
          <Animated.View
            style={[
              styles.timerArenaCard,
              timerState === 'ready' && styles.timerArenaCardReady,
              timerState === 'holding' && styles.timerArenaCardHolding,
              timerState === 'running' && styles.timerArenaCardRunning,
              { transform: [{ scale: timerState === 'idle' ? pulseAnim : 1 }] },
            ]}
          >
            <TouchableOpacity
              style={styles.timerTapArea}
              activeOpacity={1}
              onPressIn={handleHoldStart}
              onPressOut={handleHoldRelease}
            >
              {/* Inspection Display */}
              {timerState === 'inspecting' && (
                <View style={styles.inspectionBanner}>
                  <Text style={styles.inspectionLabel}>QUAN SÁT (INSPECTION)</Text>
                  <Text
                    style={[
                      styles.inspectionCountText,
                      { color: getTimerDisplayColor() },
                    ]}
                  >
                    {inspectionPenalty === 'DNF'
                      ? 'DNF'
                      : inspectionPenalty === '+2'
                      ? '+2'
                      : inspectionTimeLeft}
                  </Text>
                  <Text style={styles.inspectionHint}>
                    {inspectionTimeLeft <= 3
                      ? 'Cảnh báo 12s! Nhấn giữ để chuẩn bị xoay!'
                      : inspectionTimeLeft <= 8
                      ? '8 giây đã trôi qua!'
                      : 'Nhấn & GIỮ để vào trạng thái sẵn sàng'}
                  </Text>
                </View>
              )}

              {/* Solving Timer Display */}
              {timerState !== 'inspecting' && (
                <>
                  <Text
                    style={[
                      styles.giantTimerText,
                      { color: getTimerDisplayColor() },
                    ]}
                  >
                    {timerState === 'ready'
                      ? '0.00'
                      : timerState === 'holding'
                      ? '...'
                      : formatTime(timeMs)}
                  </Text>

                  {/* Status Indicator */}
                  <View style={styles.timerStatusPill}>
                    {timerState === 'idle' && (
                      <Text style={styles.timerStatusText}>
                        {Platform.OS === 'web'
                          ? 'GIỮ SPACE HOẶC CHẠM MÀN HÌNH ĐỂ BẮT ĐẦU'
                          : 'CHẠM VÀ GIỮ ĐỂ BẮT ĐẦU'}
                      </Text>
                    )}
                    {timerState === 'holding' && (
                      <Text style={[styles.timerStatusText, { color: DUO_ORANGE }]}>
                        GIỮ YÊN CHỜ ĐÈN XANH...
                      </Text>
                    )}
                    {timerState === 'ready' && (
                      <Text style={[styles.timerStatusText, { color: DUO_GREEN }]}>
                        ✓ SẴN SÀNG! BUÔNG TAY ĐỂ BẤM GIỜ
                      </Text>
                    )}
                    {timerState === 'running' && (
                      <Text style={[styles.timerStatusText, { color: DUO_TEXT_MUTED }]}>
                        NHẤN PHÍM BẤT KỲ HOẶC CHẠM ĐỂ DỪNG 🛑
                      </Text>
                    )}
                  </View>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </SharedLayout>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: DUO_BG,
    padding: 18,
    gap: 16,
  },

  // ── Top Controls ──
  topControlBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  cubeSelectorGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#16232B',
    padding: 3,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: DUO_CARD_BORDER,
  },
  cubeSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  cubeSelectBtnActive: {
    backgroundColor: DUO_CARD,
    borderWidth: 1.5,
    borderBottomWidth: 3,
  },
  cubeSelectBtnIcon: {
    fontSize: 12,
  },
  cubeSelectBtnText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '700',
    color: DUO_TEXT_MUTED,
    letterSpacing: 0.5,
  },
  cubeSelectBtnTextActive: {
    fontWeight: '900',
  },
  gymNavBtn: {
    backgroundColor: DUO_CARD,
    borderWidth: 1.5,
    borderColor: DUO_CARD_BORDER,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  gymNavBtnText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: DUO_BLUE,
    letterSpacing: 0.5,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  settingToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: DUO_CARD,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
  },
  settingToggleLabel: {
    fontFamily: 'Nunito Sans',
    fontSize: 13,
    fontWeight: '700',
    color: DUO_TEXT,
  },

  // ── PB Toast ──
  pbToast: {
    backgroundColor: 'rgba(255, 200, 0, 0.15)',
    borderWidth: 1.5,
    borderColor: DUO_GOLD,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  pbToastText: {
    fontFamily: 'Rubik',
    fontSize: 15,
    fontWeight: '800',
    color: DUO_GOLD,
  },

  // ── Scramble Card ──
  scrambleCard: {
    backgroundColor: DUO_CARD,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: DUO_CARD_BORDER,
    borderBottomWidth: 4,
    borderBottomColor: '#16222A',
  },
  scrambleActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap',
    gap: 8,
  },
  scrambleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  activeCubeTag: {
    borderWidth: 1.5,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activeCubeTagText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  scrambleHintMeta: {
    fontFamily: 'Nunito Sans',
    fontSize: 11,
    fontWeight: '600',
    color: DUO_TEXT_MUTED,
  },
  scrambleHeading: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: DUO_TEXT,
  },
  scrambleBtnGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  scrambleBtn: {
    backgroundColor: DUO_BG,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
  },
  scrambleBtnPrimary: {
    borderColor: 'rgba(88, 204, 2, 0.3)',
  },
  scrambleBtnText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
  },
  scrambleString: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 20,
    fontWeight: '700',
    color: DUO_TEXT,
    lineHeight: 28,
    letterSpacing: 1.2,
    textAlign: 'center',
    marginVertical: 4,
  },
  scrambleString4x4: {
    fontSize: 17,
    lineHeight: 25,
    letterSpacing: 1,
  },
  scrambleString5x5: {
    fontSize: 14,
    lineHeight: 22,
    letterSpacing: 0.8,
  },

  // ── Main Arena ──
  arenaRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 16,
    minHeight: 450,
  },

  // ── Solves Sidebar ──
  sidebarCard: {
    width: 280,
    backgroundColor: DUO_CARD,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderColor: DUO_CARD_BORDER,
    borderBottomWidth: 4,
    borderBottomColor: '#16222A',
    flexDirection: 'column',
  },
  sidebarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sidebarTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sidebarCubeBadge: {
    borderWidth: 1.5,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 7,
  },
  sidebarCubeBadgeText: {
    fontFamily: 'Rubik',
    fontSize: 10,
    fontWeight: '900',
  },
  sidebarTitle: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    color: DUO_BLUE,
  },
  sidebarCount: {
    fontFamily: 'Nunito Sans',
    fontSize: 12,
    fontWeight: '700',
    color: DUO_TEXT_MUTED,
  },

  // Quick Stat Tiles
  statTilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  statTile: {
    flex: 1,
    minWidth: '45%' as any,
    backgroundColor: DUO_BG,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
  },
  statTileLabel: {
    fontFamily: 'Rubik',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: DUO_TEXT_MUTED,
    marginBottom: 2,
  },
  statTileValue: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Rubik',
    fontSize: 16,
    fontWeight: '900',
  },

  clearBtn: {
    backgroundColor: 'rgba(255, 75, 75, 0.08)',
    borderRadius: 10,
    paddingVertical: 6,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 75, 75, 0.2)',
  },
  clearBtnText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: DUO_RED,
  },

  solvesScroll: {
    flex: 1,
  },
  emptySolvesWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    gap: 8,
  },
  emptySolvesEmoji: {
    fontSize: 36,
    opacity: 0.6,
  },
  emptySolvesText: {
    fontFamily: 'Nunito Sans',
    fontSize: 12,
    fontWeight: '600',
    color: DUO_TEXT_MUTED,
    textAlign: 'center',
    lineHeight: 18,
  },
  solveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
    gap: 8,
  },
  solveIdx: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '700',
    color: DUO_TEXT_MUTED,
    width: 22,
  },
  solveTimeBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  solveTimeVal: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Rubik',
    fontSize: 14,
    fontWeight: '800',
    color: DUO_TEXT,
  },
  pbTag: {
    fontFamily: 'Rubik',
    fontSize: 9,
    fontWeight: '900',
    color: DUO_BG,
    backgroundColor: DUO_GOLD,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  solveActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  penaltyBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: DUO_BG,
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
  },
  penaltyBadgeActive: {
    borderColor: 'rgba(255, 75, 75, 0.4)',
    backgroundColor: 'rgba(255, 75, 75, 0.1)',
  },
  penaltyBadgeText: {
    fontFamily: 'Rubik',
    fontSize: 9,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
  },
  deleteSolveBtn: {
    paddingHorizontal: 4,
  },
  deleteSolveText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
  },

  // ── Giant Timer Arena ──
  timerArenaCard: {
    flex: 1,
    backgroundColor: DUO_CARD,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: DUO_CARD_BORDER,
    borderBottomWidth: 6,
    borderBottomColor: '#16222A',
    overflow: 'hidden',
  },
  timerArenaCardHolding: {
    borderColor: DUO_ORANGE,
    backgroundColor: 'rgba(255, 150, 0, 0.04)',
  },
  timerArenaCardReady: {
    borderColor: DUO_GREEN,
    backgroundColor: 'rgba(88, 204, 2, 0.05)',
  },
  timerArenaCardRunning: {
    borderColor: DUO_CARD_BORDER,
  },

  timerTapArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  // Inspection Banner
  inspectionBanner: {
    alignItems: 'center',
    gap: 8,
  },
  inspectionLabel: {
    fontFamily: 'Rubik',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
    color: DUO_BLUE,
  },
  inspectionCountText: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Rubik',
    fontSize: 110,
    fontWeight: '900',
    letterSpacing: -4,
  },
  inspectionHint: {
    fontFamily: 'Nunito Sans',
    fontSize: 15,
    fontWeight: '700',
    color: DUO_TEXT_MUTED,
    textAlign: 'center',
  },

  // Giant Timer Display
  giantTimerText: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Rubik',
    fontSize: 104,
    fontWeight: '900',
    letterSpacing: -4,
    textAlign: 'center',
  },
  timerStatusPill: {
    marginTop: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  timerStatusText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
    letterSpacing: 0.8,
  },
});
