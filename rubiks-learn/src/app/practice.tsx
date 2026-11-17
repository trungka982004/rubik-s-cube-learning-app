import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import SharedLayout from '@/components/SharedLayout';
import { ALGORITHM_DATABASE, AlgorithmCase } from '@/data/algorithms';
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

export default function PracticeScreen() {
  const { addXP } = useGameStore();

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'F2L' | 'OLL' | 'PLL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMastered, setFilterMastered] = useState<'ALL' | 'MASTERED' | 'LEARNING'>('ALL');

  // Expanded Cards (IDs)
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  // Mastered Algorithms (IDs)
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({
    'pll-t-perm': true,
    'oll-sune': true,
    'f2l-basic-right': true,
  });

  // Drill PB Times (ID -> ms)
  const [drillPBs, setDrillPBs] = useState<Record<string, number>>({
    'pll-t-perm': 1420,
    'oll-sune': 980,
  });

  // Active Running Drill
  const [activeDrillId, setActiveDrillId] = useState<string | null>(null);
  const [drillTimeMs, setDrillTimeMs] = useState(0);
  const drillIntervalRef = useRef<any>(null);
  const drillStartRef = useRef(0);

  // Copy Feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filtered List
  const filteredAlgorithms = ALGORITHM_DATABASE.filter((algo) => {
    const matchesCategory = selectedCategory === 'ALL' || algo.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      algo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      algo.notation.toLowerCase().includes(searchQuery.toLowerCase());
    const isMastered = !!masteredIds[algo.id];
    const matchesMastery =
      filterMastered === 'ALL' ||
      (filterMastered === 'MASTERED' && isMastered) ||
      (filterMastered === 'LEARNING' && !isMastered);

    return matchesCategory && matchesSearch && matchesMastery;
  });

  // Mastery percentage
  const totalAlgos = ALGORITHM_DATABASE.length;
  const masteredCount = Object.values(masteredIds).filter(Boolean).length;
  const masteryPct = Math.round((masteredCount / totalAlgos) * 100);

  // Toggle Card Expansion
  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Toggle Mastery Status
  const handleToggleMastery = (id: string) => {
    const willBeMastered = !masteredIds[id];
    setMasteredIds((prev) => ({
      ...prev,
      [id]: willBeMastered,
    }));

    if (willBeMastered) {
      addXP(15); // Reward for mastering algorithm
    }
  };

  // Copy Algorithm Notation
  const handleCopyNotation = (id: string, text: string) => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Start / Stop Drill Timer
  const handleToggleDrillTimer = (id: string) => {
    if (activeDrillId === id) {
      // Stop drill
      if (drillIntervalRef.current) clearInterval(drillIntervalRef.current);
      const finalDrillMs = Date.now() - drillStartRef.current;
      setDrillTimeMs(finalDrillMs);
      setActiveDrillId(null);

      // Save PB if faster
      setDrillPBs((prev) => {
        const currentPB = prev[id];
        if (!currentPB || finalDrillMs < currentPB) {
          addXP(20); // Bonus XP for algorithm PB
          return { ...prev, [id]: finalDrillMs };
        }
        return prev;
      });
      addXP(5);
    } else {
      // Start new drill
      if (drillIntervalRef.current) clearInterval(drillIntervalRef.current);
      setActiveDrillId(id);
      setDrillTimeMs(0);
      drillStartRef.current = Date.now();

      drillIntervalRef.current = setInterval(() => {
        setDrillTimeMs(Date.now() - drillStartRef.current);
      }, 10);
    }
  };

  const formatDrillTime = (ms: number) => {
    return (ms / 1000).toFixed(2) + 's';
  };

  return (
    <SharedLayout>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* ── Top Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.pageTitle}>🏋️ Algorithm Gym</Text>
            <Text style={styles.pageSubtitle}>
              Luyện phản xạ cơ bắp & flashcard các công thức F2L, OLL, PLL
            </Text>
          </View>

          {/* Quick Nav to Timer */}
          <TouchableOpacity
            style={styles.timerNavBtn}
            onPress={() => router.push('/timer')}
            activeOpacity={0.8}
          >
            <Text style={styles.timerNavBtnText}>⏱️ MỞ SPEED TIMER</Text>
          </TouchableOpacity>
        </View>

        {/* ── Mastery Progress Banner ── */}
        <View style={styles.masteryBanner}>
          <View style={styles.masteryBannerTop}>
            <View style={styles.masteryTextWrap}>
              <Text style={styles.masteryHeading}>TIẾN ĐỘ THUỘC CÔNG THỨC</Text>
              <Text style={styles.masteryCount}>
                Đã thuộc <Text style={{ color: DUO_GREEN }}>{masteredCount}</Text> / {totalAlgos} công thức
              </Text>
            </View>
            <View style={styles.masteryBadge}>
              <Text style={styles.masteryBadgeText}>{masteryPct}%</Text>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${masteryPct}%` as any }]} />
          </View>
        </View>

        {/* ── Category & Search Filter Bar ── */}
        <View style={styles.filterSection}>
          {/* Category Tabs */}
          <View style={styles.categoryTabs}>
            {(['ALL', 'F2L', 'OLL', 'PLL'] as const).map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryTab, isActive && styles.categoryTabActive]}
                  onPress={() => setSelectedCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.categoryTabText, isActive && styles.categoryTabTextActive]}>
                    {cat === 'ALL' ? 'TẤT CẢ' : cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Search & Status Filters */}
          <View style={styles.subFilterRow}>
            <TextInput
              style={styles.searchInput}
              placeholder="🔍 Tìm theo tên (vd: T-Perm, Sune...)"
              placeholderTextColor={DUO_TEXT_MUTED}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <View style={styles.masteryFilterChips}>
              <TouchableOpacity
                style={[
                  styles.masteryChip,
                  filterMastered === 'ALL' && styles.masteryChipActive,
                ]}
                onPress={() => setFilterMastered('ALL')}
              >
                <Text style={styles.masteryChipText}>Tất cả</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.masteryChip,
                  filterMastered === 'MASTERED' && styles.masteryChipActive,
                ]}
                onPress={() => setFilterMastered('MASTERED')}
              >
                <Text style={styles.masteryChipText}>✓ Đã thuộc</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.masteryChip,
                  filterMastered === 'LEARNING' && styles.masteryChipActive,
                ]}
                onPress={() => setFilterMastered('LEARNING')}
              >
                <Text style={styles.masteryChipText}>🔄 Đang học</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ── Algorithm Cards Grid ── */}
        <View style={styles.algoGrid}>
          {filteredAlgorithms.map((algo) => {
            const isExpanded = !!expandedCards[algo.id];
            const isMastered = !!masteredIds[algo.id];
            const isDrilling = activeDrillId === algo.id;
            const pbTime = drillPBs[algo.id];

            return (
              <View
                key={algo.id}
                style={[
                  styles.algoCard,
                  isMastered && styles.algoCardMastered,
                  isDrilling && styles.algoCardDrilling,
                ]}
              >
                {/* Card Top: Name + Category + Badges */}
                <View style={styles.cardHeader}>
                  <View style={styles.titleBlock}>
                    <Text style={styles.algoName}>{algo.name}</Text>
                    <View style={styles.badgeRow}>
                      <View style={[styles.catBadge, algo.category === 'PLL' && styles.catBadgePLL, algo.category === 'OLL' && styles.catBadgeOLL]}>
                        <Text style={styles.catBadgeText}>{algo.category}</Text>
                      </View>
                      <Text style={styles.moveCountText}>• {algo.movesCount} bước</Text>
                      {algo.subcategory && (
                        <Text style={styles.subcategoryText}>• {algo.subcategory}</Text>
                      )}
                    </View>
                  </View>

                  {/* Mastered Status Button */}
                  <TouchableOpacity
                    style={[styles.masteryBtn, isMastered && styles.masteryBtnActive]}
                    onPress={() => handleToggleMastery(algo.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.masteryBtnText, isMastered && { color: DUO_GREEN }]}>
                      {isMastered ? '✓ ĐÃ THUỘC' : 'CHƯA THUỘC'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Recognition Clue */}
                <Text style={styles.recognitionText}>
                  💡 <Text style={{ fontWeight: '700' }}>Nhận diện:</Text> {algo.recognition}
                </Text>

                {/* Notation Area (Hidden by default for Flashcard effect) */}
                {isExpanded ? (
                  <View style={styles.notationExpandedWrap}>
                    <Text style={styles.notationHeading}>THUẬT TOÁN (FINGER-TRICKS):</Text>
                    <View style={styles.notationBox}>
                      <Text style={styles.notationCode}>{algo.triggers}</Text>
                    </View>

                    {/* Bottom Actions inside Card */}
                    <View style={styles.cardActionRow}>
                      <TouchableOpacity
                        style={styles.copyBtn}
                        onPress={() => handleCopyNotation(algo.id, algo.notation)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.copyBtnText}>
                          {copiedId === algo.id ? '✓ ĐÃ SAO CHÉP' : '📋 SAO CHÉP'}
                        </Text>
                      </TouchableOpacity>

                      {/* Mini Drill Timer */}
                      <TouchableOpacity
                        style={[styles.drillTimerBtn, isDrilling && styles.drillTimerBtnActive]}
                        onPress={() => handleToggleDrillTimer(algo.id)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.drillTimerBtnText}>
                          {isDrilling
                            ? `🛑 DỪNG (${formatDrillTime(drillTimeMs)})`
                            : '⏱️ BẮT ĐẦU DRILL'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* PB Execution Display */}
                    {pbTime && (
                      <View style={styles.pbExecutionRow}>
                        <Text style={styles.pbExecutionText}>
                          🏆 Kỷ lục ngón tay (PB): <Text style={{ color: DUO_GREEN, fontWeight: '900' }}>{formatDrillTime(pbTime)}</Text>
                        </Text>
                      </View>
                    )}
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.revealBtn}
                    onPress={() => toggleExpand(algo.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.revealBtnText}>👁️ LẬT THẺ XEM CÔNG THỨC</Text>
                  </TouchableOpacity>
                )}

                {/* Toggle Collapse Button when Expanded */}
                {isExpanded && (
                  <TouchableOpacity
                    style={styles.collapseBtn}
                    onPress={() => toggleExpand(algo.id)}
                  >
                    <Text style={styles.collapseBtnText}>▲ Thu gọn thẻ</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SharedLayout>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: DUO_BG,
  },
  content: {
    padding: 20,
    gap: 20,
    maxWidth: 1200,
    ...(Platform.OS === 'web' ? { marginHorizontal: 'auto' as any, width: '100%' as any } : {}),
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 14,
  },
  pageTitle: {
    fontFamily: 'Rubik',
    fontSize: 28,
    fontWeight: '900',
    color: DUO_TEXT,
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontFamily: 'Nunito Sans',
    fontSize: 15,
    color: DUO_TEXT_MUTED,
    fontWeight: '600',
    marginTop: 2,
  },
  timerNavBtn: {
    backgroundColor: DUO_CARD,
    borderWidth: 1.5,
    borderColor: DUO_GREEN,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 3,
    borderBottomColor: DUO_GREEN_DARK,
  },
  timerNavBtnText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '900',
    color: DUO_GREEN,
    letterSpacing: 0.5,
  },

  // ── Mastery Banner ──
  masteryBanner: {
    backgroundColor: DUO_CARD,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: DUO_CARD_BORDER,
    borderBottomWidth: 4,
    borderBottomColor: '#16222A',
    gap: 12,
  },
  masteryBannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  masteryTextWrap: {
    gap: 3,
  },
  masteryHeading: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: DUO_TEXT_MUTED,
  },
  masteryCount: {
    fontFamily: 'Nunito Sans',
    fontSize: 16,
    fontWeight: '700',
    color: DUO_TEXT,
  },
  masteryBadge: {
    backgroundColor: 'rgba(88, 204, 2, 0.15)',
    borderWidth: 1.5,
    borderColor: DUO_GREEN,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  masteryBadgeText: {
    fontFamily: 'Rubik',
    fontSize: 18,
    fontWeight: '900',
    color: DUO_GREEN,
  },
  progressBarTrack: {
    height: 10,
    backgroundColor: DUO_BG,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: DUO_GREEN,
    borderRadius: 5,
  },

  // ── Filter Section ──
  filterSection: {
    gap: 12,
  },
  categoryTabs: {
    flexDirection: 'row',
    gap: 10,
  },
  categoryTab: {
    flex: 1,
    backgroundColor: DUO_CARD,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: DUO_CARD_BORDER,
    borderBottomWidth: 3,
    borderBottomColor: '#16222A',
  },
  categoryTabActive: {
    borderColor: DUO_BLUE,
    backgroundColor: 'rgba(28, 176, 246, 0.12)',
    borderBottomColor: '#1490D4',
  },
  categoryTabText: {
    fontFamily: 'Rubik',
    fontSize: 13,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
    letterSpacing: 0.5,
  },
  categoryTabTextActive: {
    color: DUO_BLUE,
  },

  subFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    minWidth: 260,
    backgroundColor: DUO_CARD,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
    color: DUO_TEXT,
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    fontWeight: '600',
  },
  masteryFilterChips: {
    flexDirection: 'row',
    gap: 6,
  },
  masteryChip: {
    backgroundColor: DUO_CARD,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
  },
  masteryChipActive: {
    borderColor: DUO_GOLD,
    backgroundColor: 'rgba(255, 200, 0, 0.12)',
  },
  masteryChipText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
  },

  // ── Algorithm Grid ──
  algoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  algoCard: {
    flex: 1,
    minWidth: 320,
    backgroundColor: DUO_CARD,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: DUO_CARD_BORDER,
    borderBottomWidth: 4,
    borderBottomColor: '#16222A',
    gap: 12,
  },
  algoCardMastered: {
    borderColor: 'rgba(88, 204, 2, 0.4)',
  },
  algoCardDrilling: {
    borderColor: DUO_ORANGE,
    backgroundColor: 'rgba(255, 150, 0, 0.04)',
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  algoName: {
    fontFamily: 'Rubik',
    fontSize: 19,
    fontWeight: '900',
    color: DUO_TEXT,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  catBadge: {
    backgroundColor: 'rgba(28, 176, 246, 0.15)',
    borderWidth: 1,
    borderColor: DUO_BLUE,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catBadgePLL: {
    borderColor: '#CE82FF',
    backgroundColor: 'rgba(206, 130, 255, 0.15)',
  },
  catBadgeOLL: {
    borderColor: DUO_GOLD,
    backgroundColor: 'rgba(255, 200, 0, 0.15)',
  },
  catBadgeText: {
    fontFamily: 'Rubik',
    fontSize: 10,
    fontWeight: '800',
    color: DUO_TEXT,
  },
  moveCountText: {
    fontFamily: 'Nunito Sans',
    fontSize: 12,
    color: DUO_TEXT_MUTED,
    fontWeight: '700',
  },
  subcategoryText: {
    fontFamily: 'Nunito Sans',
    fontSize: 12,
    color: DUO_TEXT_MUTED,
    fontWeight: '600',
  },

  masteryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: DUO_BG,
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
  },
  masteryBtnActive: {
    backgroundColor: 'rgba(88, 204, 2, 0.12)',
    borderColor: DUO_GREEN,
  },
  masteryBtnText: {
    fontFamily: 'Rubik',
    fontSize: 10,
    fontWeight: '900',
    color: DUO_TEXT_MUTED,
    letterSpacing: 0.5,
  },

  recognitionText: {
    fontFamily: 'Nunito Sans',
    fontSize: 13,
    color: DUO_TEXT_MUTED,
    lineHeight: 18,
  },

  revealBtn: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: DUO_CARD_BORDER,
  },
  revealBtnText: {
    fontFamily: 'Rubik',
    fontSize: 12,
    fontWeight: '800',
    color: DUO_BLUE,
    letterSpacing: 0.5,
  },

  // ── Expanded Notation View ──
  notationExpandedWrap: {
    gap: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  notationHeading: {
    fontFamily: 'Rubik',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: DUO_TEXT_MUTED,
  },
  notationBox: {
    backgroundColor: DUO_BG,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
  },
  notationCode: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 15,
    fontWeight: '700',
    color: DUO_GREEN,
    lineHeight: 22,
    letterSpacing: 0.5,
  },

  cardActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  copyBtn: {
    backgroundColor: DUO_BG,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: DUO_CARD_BORDER,
  },
  copyBtnText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '800',
    color: DUO_TEXT_MUTED,
  },
  drillTimerBtn: {
    flex: 1,
    backgroundColor: DUO_BLUE,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: '#1490D4',
  },
  drillTimerBtnActive: {
    backgroundColor: DUO_RED,
    borderBottomColor: '#C02A2A',
  },
  drillTimerBtnText: {
    fontFamily: 'Rubik',
    fontSize: 11,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 0.5,
  },

  pbExecutionRow: {
    backgroundColor: 'rgba(88, 204, 2, 0.08)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(88, 204, 2, 0.2)',
  },
  pbExecutionText: {
    fontFamily: 'Nunito Sans',
    fontSize: 12,
    fontWeight: '700',
    color: DUO_TEXT,
  },

  collapseBtn: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  collapseBtnText: {
    fontFamily: 'Nunito Sans',
    fontSize: 11,
    fontWeight: '700',
    color: DUO_TEXT_MUTED,
  },
});
