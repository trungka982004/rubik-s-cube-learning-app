import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import SharedLayout from '@/components/SharedLayout';
import { Colors, Spacing, Radius, Layout } from '@/constants/designTokens';
import useGameStore from '@/store/gameStore';

interface SolveBucket {
  range: string;
  count: number;
  pct: number;
  color: string;
}

const SOLVE_DISTRIBUTION: SolveBucket[] = [
  { range: '<10s', count: 18, pct: 28, color: Colors.duo.green },
  { range: '10-12s', count: 42, pct: 65, color: Colors.duo.blue },
  { range: '12-15s', count: 64, pct: 100, color: Colors.duo.gold },
  { range: '15-18s', count: 32, pct: 50, color: Colors.duo.orange },
  { range: '18s+', count: 12, pct: 18, color: Colors.duo.red },
];

export default function StatisticsScreen() {
  const { user } = useGameStore();
  const [selectedRange, setSelectedRange] = useState<'30days' | 'all'>('30days');

  return (
    <SharedLayout>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Banner */}
        <View style={styles.headerBanner}>
          <View style={styles.headerIconWrap}>
            <Text style={{ fontSize: 36 }}>📊</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Phân Tích & Thống Kê Giải Rubik</Text>
            <Text style={styles.headerSubtitle}>
              Theo dõi tốc độ xoay khối, thời gian Ao5/Ao12 và lời khuyên huấn luyện viên AI!
            </Text>
          </View>
          <TouchableOpacity
            style={styles.drillCtaBtn}
            onPress={() => router.push('/timer')}
            activeOpacity={0.85}
          >
            <Text style={styles.drillCtaBtnText}>BẤM GIỜ NGAY ➔</Text>
          </TouchableOpacity>
        </View>

        {/* ── Key PB & Average Cards Row ── */}
        <View style={styles.statsOverviewRow}>
          {[
            { label: 'KỶ LỤC ĐƠN (PB)', value: '8.72s', sub: 'Gan 12 Maglev • WCA', icon: '🏆', color: Colors.duo.gold },
            { label: 'TRUNG BÌNH AO5', value: '11.34s', sub: 'Tốt nhất tuần này', icon: '⚡', color: Colors.duo.green },
            { label: 'TRUNG BÌNH AO12', value: '12.87s', sub: 'Ổn định Sub-13s', icon: '🎯', color: Colors.duo.blue },
            { label: 'TỔNG SỐ LẦN GIẢI', value: '342', sub: 'Đã hoàn thành 100%', icon: '🧊', color: Colors.duo.purpleLight },
          ].map((item, idx) => (
            <View key={idx} style={styles.statBox}>
              <View style={styles.statBoxTop}>
                <Text style={styles.statBoxLabel}>{item.label}</Text>
                <Text style={{ fontSize: 18 }}>{item.icon}</Text>
              </View>
              <Text style={[styles.statBoxValue, { color: item.color }]}>{item.value}</Text>
              <Text style={styles.statBoxSub}>{item.sub}</Text>
            </View>
          ))}
        </View>

        {/* ── 2-Column Responsive Layout ── */}
        <View style={styles.layout}>
          {/* Main Column */}
          <View style={styles.mainColumn}>
            {/* Visual Distribution Chart */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardTitle}>Phân Phối Thời Gian Giải</Text>
                  <Text style={styles.cardSub}>168 lượt giải trong 30 ngày gần nhất</Text>
                </View>
                <View style={styles.filterPill}>
                  <Text style={styles.filterPillText}>30 NGÀY GẦN NHẤT</Text>
                </View>
              </View>

              {/* Bar Chart Container */}
              <View style={styles.chartContainer}>
                {SOLVE_DISTRIBUTION.map((bucket, i) => (
                  <View key={i} style={styles.barCol}>
                    <Text style={styles.barCountLabel}>{bucket.count}</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { height: `${bucket.pct}%` as any, backgroundColor: bucket.color },
                        ]}
                      />
                    </View>
                    <Text style={styles.barRangeLabel}>{bucket.range}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* CFOP Phase Breakdown Card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardTitle}>Chi Tiết Từng Bước CFOP</Text>
                  <Text style={styles.cardSub}>Thời gian trung bình từng giai đoạn của khối 3x3</Text>
                </View>
              </View>

              <View style={styles.phaseBreakdownList}>
                {[
                  { phase: '1. Cross (Dấu cộng trắng)', time: '1.8s', target: '< 2.0s', status: 'XUẤT SẮC ✓', color: Colors.duo.green, pct: '18%' },
                  { phase: '2. F2L (2 Tầng đầu tiên)', time: '6.8s', target: '< 5.5s', status: 'CẦN LUYỆN TẬP ⚠️', color: Colors.duo.orange, pct: '60%' },
                  { phase: '3. OLL (Định hướng mặt vàng)', time: '2.1s', target: '< 2.5s', status: 'ĐẠT CHUẨN ✓', color: Colors.duo.blue, pct: '21%' },
                  { phase: '4. PLL (Hoán vị mặt vàng)', time: '2.0s', target: '< 2.0s', status: 'RẤT TỐT ✓', color: Colors.duo.gold, pct: '20%' },
                ].map((p, idx) => (
                  <View key={idx} style={styles.phaseItem}>
                    <View style={styles.phaseItemTop}>
                      <Text style={styles.phaseItemName}>{p.phase}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Text style={[styles.phaseItemTime, { color: p.color }]}>{p.time}</Text>
                        <View style={[styles.phaseStatusBadge, { backgroundColor: `${p.color}20` }]}>
                          <Text style={[styles.phaseStatusText, { color: p.color }]}>{p.status}</Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.phaseTrackBar}>
                      <View style={[styles.phaseFillBar, { width: p.pct as any, backgroundColor: p.color }]} />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Right Column (AI Coach) */}
          <View style={styles.sideColumn}>
            {/* AI Coach Card */}
            <View style={styles.coachCard}>
              <View style={styles.coachHeader}>
                <Text style={{ fontSize: 26 }}>🤖</Text>
                <Text style={styles.coachTitle}>Huấn Luyện Viên AI Cuber</Text>
              </View>

              <View style={styles.coachAdviceBox}>
                <Text style={styles.coachAdviceTitle}>⚠️ Điểm nghẽn lớn nhất: F2L Pause</Text>
                <Text style={styles.coachAdviceText}>
                  Bạn mất trung bình 6.8s ở tầng F2L do việc dừng lại (Pause) để tìm viên cạnh tiếp theo. Hãy tập luyện quay chậm (Slow Turning) không ngừng để rèn kỹ năng Lookahead!
                </Text>
              </View>

              <View style={styles.coachAdviceBox}>
                <Text style={styles.coachAdviceTitle}>⚡ Mẹo T-Perm & U-Perm Fingertricks</Text>
                <Text style={styles.coachAdviceText}>
                  Thời gian PLL của bạn đang ở mức 2.0s. Nếu dùng ngón nhẫn kéo U2 thay vì xoay cổ tay, bạn sẽ dễ dàng cán mốc Sub-1.2s cho T-Perm!
                </Text>
              </View>

              <TouchableOpacity
                style={styles.coachActionBtn}
                onPress={() => router.push('/practice')}
                activeOpacity={0.85}
              >
                <Text style={styles.coachActionBtnText}>LUYỆN LOOKAHEAD TRONG GYM</Text>
              </TouchableOpacity>
            </View>

            {/* Milestones Showcase */}
            <View style={styles.milestoneCard}>
              <View style={styles.coachHeader}>
                <Text style={{ fontSize: 26 }}>🎖️</Text>
                <Text style={styles.coachTitle}>Cột Mốc Tốc Độ</Text>
              </View>

              {[
                { title: 'Sub-60s (Dưới 1 phút)', date: 'Đạt được tháng 8/2026', done: true },
                { title: 'Sub-30s (Bậc Thầy F2L)', date: 'Đạt được tháng 9/2026', done: true },
                { title: 'Sub-20s (Speedcuber Chuyên Nghiệp)', date: 'Đạt được tháng 10/2026', done: true },
                { title: 'Sub-10s (Huyền Thoại Đỉnh Cao)', date: 'Mục tiêu tiếp theo (PB: 8.72s)', done: false },
              ].map((m, i) => (
                <View key={i} style={styles.milestoneRow}>
                  <Text style={{ fontSize: 18 }}>{m.done ? '🏆' : '🔒'}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.milestoneName, m.done && styles.milestoneNameDone]}>{m.title}</Text>
                    <Text style={styles.milestoneDate}>{m.date}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SharedLayout>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.duo.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    maxWidth: 1240,
    ...(Platform.OS === 'web' ? { marginHorizontal: 'auto' as any, width: '100%' as any } : {}),
  },

  // ── Header Banner ──
  headerBanner: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginBottom: 20,
  },
  headerIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    borderWidth: 2,
    borderColor: Colors.duo.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 22,
    fontWeight: '900',
    color: Colors.duo.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    color: Colors.duo.textMuted,
    lineHeight: 20,
  },
  drillCtaBtn: {
    backgroundColor: Colors.duo.green,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.greenDark,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  drillCtaBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  // ── Stats Overview ──
  statsOverviewRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  statBox: {
    flex: 1,
    minWidth: 160,
    backgroundColor: Colors.duo.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 18,
    gap: 4,
  },
  statBoxTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statBoxLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.duo.textMuted,
    letterSpacing: 0.8,
  },
  statBoxValue: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  statBoxSub: {
    fontSize: 11,
    color: Colors.duo.textMuted,
  },

  // ── Layout ──
  layout: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'flex-start',
  },
  mainColumn: {
    flex: 2,
    gap: 20,
  },
  sideColumn: {
    flex: 1,
    gap: 20,
    ...(Platform.OS === 'web'
      ? {
          position: 'sticky' as any,
          top: Layout.headerHeight + 20,
        }
      : {}),
  },

  // ── Card ──
  card: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 22,
    gap: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  cardSub: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    marginTop: 2,
  },
  filterPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  filterPillText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.duo.textMuted,
    letterSpacing: 0.6,
  },

  // Chart
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 190,
    paddingTop: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.duo.border,
    paddingBottom: 8,
  },
  barCol: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  barCountLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  barTrack: {
    width: 38,
    height: 120,
    backgroundColor: '#1E2D38',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: 12,
  },
  barRangeLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.textMuted,
  },

  // Phase Breakdown
  phaseBreakdownList: {
    gap: 14,
  },
  phaseItem: {
    gap: 6,
  },
  phaseItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  phaseItemName: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  phaseItemTime: {
    fontSize: 14,
    fontWeight: '900',
  },
  phaseStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  phaseStatusText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  phaseTrackBar: {
    height: 8,
    backgroundColor: '#1E2D38',
    borderRadius: 4,
    overflow: 'hidden',
  },
  phaseFillBar: {
    height: '100%',
    borderRadius: 4,
  },

  // ── AI Coach ──
  coachCard: {
    backgroundColor: '#182B36',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#26485C',
    borderBottomWidth: 5,
    borderBottomColor: '#1A3342',
    padding: 20,
    gap: 14,
  },
  coachHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  coachTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.duo.blue,
  },
  coachAdviceBox: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  coachAdviceTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: Colors.duo.gold,
  },
  coachAdviceText: {
    fontSize: 12,
    color: Colors.duo.text,
    lineHeight: 18,
  },
  coachActionBtn: {
    backgroundColor: Colors.duo.blue,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.blueDark,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  coachActionBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  // ── Milestones ──
  milestoneCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 20,
    gap: 14,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  milestoneName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.duo.textMuted,
  },
  milestoneNameDone: {
    color: Colors.duo.text,
    fontWeight: '800',
  },
  milestoneDate: {
    fontSize: 11,
    color: Colors.duo.textMuted,
    marginTop: 2,
  },
});
