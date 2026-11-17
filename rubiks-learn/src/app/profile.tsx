import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import SharedLayout from '@/components/SharedLayout';
import { Colors, Spacing, Radius, Layout } from '@/constants/designTokens';
import useGameStore from '@/store/gameStore';

interface BadgeItem {
  id: string;
  name: string;
  desc: string;
  icon: string;
  progress: string;
  pct: number;
  unlocked: boolean;
  color: string;
}

const BADGES: BadgeItem[] = [
  { id: 'first', name: 'Khởi Đầu Cuber', desc: 'Giải bài học Rubik đầu tiên', icon: '🧩', progress: '1/1', pct: 100, unlocked: true, color: Colors.duo.green },
  { id: 'streak_7', name: 'Ngọn Lửa Bền Bỉ', desc: 'Duy trì chuỗi 7 ngày liên tục', icon: '🔥', progress: '7/7', pct: 100, unlocked: true, color: Colors.duo.orange },
  { id: 'streak_30', name: 'Huyền Thoại 30 Ngày', desc: 'Duy trì chuỗi 30 ngày luyện tập', icon: '⚡', progress: '14/30', pct: 46, unlocked: false, color: Colors.duo.gold },
  { id: 'sub_15', name: 'Chớp Mắt Sub-15s', desc: 'Giải Rubik 3x3 dưới 15 giây', icon: '⏱️', progress: '8.72s ✓', pct: 100, unlocked: true, color: Colors.duo.blue },
  { id: 'cfop_pll', name: 'Bậc Thầy 21 PLL', desc: 'Học thuộc trọn bộ 21 thuật toán hoán vị', icon: '🏆', progress: '14/21', pct: 66, unlocked: false, color: Colors.duo.purpleLight },
  { id: 'diamond', name: 'Giải Đấu Kim Cương', desc: 'Lọt vào top 3 Giải Đấu Kim Cương', icon: '💎', progress: 'Hạng #3 ✓', pct: 100, unlocked: true, color: '#38BDF8' },
];

export default function ProfileScreen() {
  const { user } = useGameStore();
  const [activeTab, setActiveTab] = useState<'stats' | 'friends'>('stats');

  return (
    <SharedLayout>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header Card */}
        <View style={styles.profileHeaderCard}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>
              {user?.username?.charAt(0).toUpperCase() ?? 'S'}
            </Text>
            <View style={styles.onlineBadge} />
          </View>

          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.username}>{user?.username ?? 'Sarah Speedcuber'}</Text>
              <View style={styles.proBadge}>
                <Text style={styles.proBadgeText}>PRO</Text>
              </View>
            </View>
            <Text style={styles.userHandle}>@sarah_cubes • WCA: 2026SARA01</Text>
            <Text style={styles.joinDate}>📅 Gia nhập tháng 8 năm 2026 • Cấp độ {user?.level ?? 18}</Text>
          </View>

          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={() => alert('Chức năng chỉnh sửa hồ sơ & đổi avatar')}
            activeOpacity={0.8}
          >
            <Text style={styles.editProfileBtnText}>CHỈNH SỬA</Text>
          </TouchableOpacity>
        </View>

        {/* ── Stats Grid (4 Tactile 3D Cards) ── */}
        <View style={styles.statsGrid}>
          {[
            { label: 'TỔNG ĐIỂM KN', value: (user?.totalXP ?? 24850).toLocaleString(), icon: '⚡', color: Colors.duo.gold },
            { label: 'CHUỖI HIỆN TẠI', value: `${user?.streak ?? 14} Ngày`, icon: '🔥', color: Colors.duo.orange },
            { label: 'GIẢI ĐẤU CAO NHẤT', value: 'Kim Cương', icon: '💎', color: Colors.duo.blue },
            { label: 'BÀI ĐÃ HOÀN THÀNH', value: '42 Bài', icon: '📚', color: Colors.duo.green },
          ].map((stat, i) => (
            <View key={i} style={styles.statCard}>
              <View style={styles.statHeader}>
                <Text style={{ fontSize: 20 }}>{stat.icon}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            </View>
          ))}
        </View>

        {/* ── 2-Column Responsive Layout ── */}
        <View style={styles.layout}>
          {/* Main Column: Badges Showcase */}
          <View style={styles.mainColumn}>
            <View style={styles.badgesCard}>
              <View style={styles.cardHeaderRow}>
                <View>
                  <Text style={styles.cardHeaderTitle}>Huy Hiệu & Thành Tích</Text>
                  <Text style={styles.cardHeaderSub}>Đã mở khóa 4 / 6 huy hiệu danh giá</Text>
                </View>
                <View style={styles.badgeProgressPill}>
                  <Text style={styles.badgeProgressPillText}>66% HOÀN THÀNH</Text>
                </View>
              </View>

              <View style={styles.badgeGrid}>
                {BADGES.map((b) => (
                  <View key={b.id} style={[styles.badgeItemCard, !b.unlocked && styles.badgeItemCardLocked]}>
                    <View style={[styles.badgeIconWrap, { backgroundColor: `${b.color}20` }]}>
                      <Text style={{ fontSize: 28, opacity: b.unlocked ? 1 : 0.4 }}>{b.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={[styles.badgeName, !b.unlocked && styles.badgeNameLocked]}>{b.name}</Text>
                        <Text style={[styles.badgeProgressText, { color: b.color }]}>{b.progress}</Text>
                      </View>
                      <Text style={styles.badgeDesc}>{b.desc}</Text>
                      <View style={styles.badgeProgressBar}>
                        <View style={[styles.badgeProgressFill, { width: `${b.pct}%` as any, backgroundColor: b.color }]} />
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Right Column: Friend Quests & Social */}
          <View style={styles.sideColumn}>
            {/* Friend Quest Card */}
            <View style={styles.sideCard}>
              <View style={styles.sideCardHeader}>
                <Text style={{ fontSize: 22 }}>🤝</Text>
                <Text style={styles.sideCardTitle}>Nhiệm Vụ Bạn Bè</Text>
              </View>
              <Text style={styles.friendQuestTitle}>Giải 50 bài học cùng Alex</Text>
              <Text style={styles.friendQuestSub}>Còn lại 3 ngày để cùng nhau đạt mốc 100 Đá Quý!</Text>
              <View style={styles.friendQuestProgressTrack}>
                <View style={[styles.friendQuestProgressFill, { width: '70%' as any }]} />
              </View>
              <Text style={styles.friendQuestProgressLabel}>35 / 50 Bài</Text>
            </View>

            {/* Friends Leaderboard Snippet */}
            <View style={styles.sideCard}>
              <View style={styles.sideCardHeader}>
                <Text style={{ fontSize: 22 }}>👥</Text>
                <Text style={styles.sideCardTitle}>Bạn Bè Speedcuber</Text>
              </View>
              {[
                { name: 'Alex Cuber', streak: '18 ngày', xp: '26.4k', online: true },
                { name: 'David Gan', streak: '9 ngày', xp: '18.1k', online: false },
                { name: 'Minh Rubik', streak: '24 ngày', xp: '31.2k', online: true },
              ].map((f, idx) => (
                <View key={idx} style={styles.friendRow}>
                  <View style={styles.friendAvatar}>
                    <Text style={{ fontSize: 13, fontWeight: '900', color: '#fff' }}>{f.name.charAt(0)}</Text>
                    {f.online && <View style={styles.friendOnlineDot} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.friendName}>{f.name}</Text>
                    <Text style={styles.friendSub}>🔥 {f.streak}</Text>
                  </View>
                  <Text style={styles.friendXp}>{f.xp} KN</Text>
                </View>
              ))}
              <TouchableOpacity
                style={styles.addFriendBtn}
                onPress={() => alert('Chức năng thêm bạn bè qua mã WCA')}
                activeOpacity={0.8}
              >
                <Text style={styles.addFriendBtnText}>+ THÊM BẠN BÈ MỚI</Text>
              </TouchableOpacity>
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

  // ── Profile Header ──
  profileHeaderCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.duo.green,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#7FE824',
    position: 'relative',
  },
  avatarLargeText: {
    fontSize: 34,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.duo.green,
    borderWidth: 3,
    borderColor: Colors.duo.card,
  },
  profileInfo: {
    flex: 1,
    gap: 4,
    minWidth: 240,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  username: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 24,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  proBadge: {
    backgroundColor: 'rgba(255, 200, 0, 0.2)',
    borderWidth: 1.5,
    borderColor: Colors.duo.gold,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  proBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.duo.gold,
    letterSpacing: 0.8,
  },
  userHandle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.duo.blue,
  },
  joinDate: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    marginTop: 2,
  },
  editProfileBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  editProfileBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.text,
    letterSpacing: 0.8,
  },

  // ── Stats Grid ──
  statsGrid: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    minWidth: 160,
    backgroundColor: Colors.duo.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 18,
    gap: 6,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.duo.textMuted,
    letterSpacing: 0.8,
  },
  statValue: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.3,
  },

  // ── Layout ──
  layout: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'flex-start',
  },
  mainColumn: {
    flex: 2,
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

  // ── Badges ──
  badgesCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 22,
    gap: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeaderTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  cardHeaderSub: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    marginTop: 2,
  },
  badgeProgressPill: {
    backgroundColor: 'rgba(88, 204, 2, 0.15)',
    borderWidth: 1,
    borderColor: Colors.duo.green,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeProgressPillText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.duo.green,
    letterSpacing: 0.6,
  },
  badgeGrid: {
    gap: 12,
  },
  badgeItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#152228',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    padding: 14,
  },
  badgeItemCardLocked: {
    opacity: 0.65,
  },
  badgeIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  badgeNameLocked: {
    color: Colors.duo.textMuted,
  },
  badgeProgressText: {
    fontSize: 11,
    fontWeight: '900',
  },
  badgeDesc: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    marginTop: 2,
    marginBottom: 6,
  },
  badgeProgressBar: {
    height: 6,
    backgroundColor: '#25343E',
    borderRadius: 3,
    overflow: 'hidden',
  },
  badgeProgressFill: {
    height: '100%',
    borderRadius: 3,
  },

  // ── Side Cards ──
  sideCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 18,
    gap: 12,
  },
  sideCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sideCardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  friendQuestTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  friendQuestSub: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    lineHeight: 16,
  },
  friendQuestProgressTrack: {
    height: 10,
    backgroundColor: '#25343E',
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 4,
  },
  friendQuestProgressFill: {
    height: '100%',
    backgroundColor: Colors.duo.gold,
    borderRadius: 5,
  },
  friendQuestProgressLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.gold,
    alignSelf: 'flex-end',
  },

  // Friends
  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  friendAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#25343E',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  friendOnlineDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.duo.green,
    borderWidth: 2,
    borderColor: Colors.duo.card,
  },
  friendName: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  friendSub: {
    fontSize: 11,
    color: Colors.duo.orange,
    fontWeight: '800',
  },
  friendXp: {
    fontSize: 12,
    fontWeight: '900',
    color: Colors.duo.gold,
  },
  addFriendBtn: {
    backgroundColor: 'rgba(28, 176, 246, 0.12)',
    borderWidth: 1.5,
    borderColor: Colors.duo.blue,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  addFriendBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.blue,
    letterSpacing: 0.6,
  },
});
