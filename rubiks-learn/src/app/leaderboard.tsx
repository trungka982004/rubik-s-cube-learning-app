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

const CHEST_ASSET = require('../../assets/images/duo_chest.png');

interface LeagueUser {
  rank: number;
  name: string;
  xp: number;
  streak: number;
  isCurrentUser?: boolean;
  avatarLetter: string;
  status?: 'promote' | 'demote' | 'stay';
}

const LEAGUE_USERS: LeagueUser[] = [
  { rank: 1, name: 'CubeKing99', xp: 34200, streak: 45, avatarLetter: 'K', status: 'promote' },
  { rank: 2, name: 'SpeedSolverX', xp: 29800, streak: 28, avatarLetter: 'S', status: 'promote' },
  { rank: 3, name: 'Sarah (Bạn)', xp: 24850, streak: 14, isCurrentUser: true, avatarLetter: 'S', status: 'promote' },
  { rank: 4, name: 'CFOP_Master', xp: 22100, streak: 19, avatarLetter: 'C', status: 'promote' },
  { rank: 5, name: 'RubikWizard', xp: 19400, streak: 12, avatarLetter: 'W', status: 'promote' },
  { rank: 6, name: 'FastFingers', xp: 18100, streak: 9, avatarLetter: 'F', status: 'stay' },
  { rank: 7, name: 'BlindSolver', xp: 16900, streak: 15, avatarLetter: 'B', status: 'stay' },
  { rank: 8, name: 'Sub20Dream', xp: 15200, streak: 7, avatarLetter: 'D', status: 'stay' },
  { rank: 9, name: 'ApexCuber', xp: 13900, streak: 11, avatarLetter: 'A', status: 'stay' },
  { rank: 10, name: 'TwistyMind', xp: 12400, streak: 6, avatarLetter: 'T', status: 'stay' },
  { rank: 11, name: 'CrossNinja', xp: 9800, streak: 4, avatarLetter: 'N', status: 'demote' },
  { rank: 12, name: 'SlowAndSteady', xp: 7600, streak: 2, avatarLetter: 'L', status: 'demote' },
];

interface ShopItem {
  id: string;
  name: string;
  desc: string;
  price: number;
  icon: string;
}

const SHOP_ITEMS: ShopItem[] = [
  { id: 'freeze', name: 'Đóng Băng Chuỗi', desc: 'Bảo vệ chuỗi Streak nếu bạn quên luyện tập 1 ngày.', price: 200, icon: '🧊' },
  { id: 'double_xp', name: 'Bình X2 Kinh Nghiệm', desc: 'Nhân đôi số KN nhận được trong vòng 30 phút tới.', price: 150, icon: '🧪' },
  { id: 'hearts', name: 'Hồi Phục Trọn Vẹn 5 Tim', desc: 'Lập tức nạp đầy 5 tim để giải bài không gián đoạn.', price: 100, icon: '❤️' },
  { id: 'skin_cyber', name: 'Skin Rubik Cyberpunk', desc: 'Khối Rubik 3D phong cách viễn tưởng phát sáng.', price: 1200, icon: '✨' },
];

export default function LeaderboardScreen() {
  const { user } = useGameStore();
  const [selectedTab, setSelectedTab] = useState<'league' | 'shop'>('league');
  const [gems, setGems] = useState(5420);

  const handleBuyItem = (item: ShopItem) => {
    if (gems < item.price) {
      alert('Không đủ Đá Quý 💎! Hãy giải thêm bài tập để kiếm thêm!');
      return;
    }
    setGems((prev) => prev - item.price);
    alert(`🎉 Bạn đã mua thành công "${item.name}"!`);
  };

  return (
    <SharedLayout>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Diamond League Header Banner */}
        <View style={styles.leagueBanner}>
          <View style={styles.leagueShieldBox}>
            <Text style={{ fontSize: 44 }}>💎</Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.leagueTagRow}>
              <View style={styles.leagueTagBadge}>
                <Text style={styles.leagueTagText}>GIẢI ĐẤU KIM CƯƠNG</Text>
              </View>
              <Text style={styles.countdownText}>⏱️ Kết thúc trong 2 ngày 14 giờ</Text>
            </View>
            <Text style={styles.leagueTitle}>Bảng Xếp Hạng Speedcubing Tuần</Text>
            <Text style={styles.leagueSubtitle}>
              Top 10 Cuber sẽ thăng hạng vào giải đấu Vô Địch Cúp Vàng! Top 3 nhận Rương Đá Quý!
            </Text>
          </View>
        </View>

        {/* Tab Toggle (League / Shop) */}
        <View style={styles.tabToggleRow}>
          <TouchableOpacity
            style={[styles.tabToggleBtn, selectedTab === 'league' && styles.tabToggleBtnActive]}
            onPress={() => setSelectedTab('league')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabToggleText, selectedTab === 'league' && styles.tabToggleTextActive]}>
              🏆 BẢNG ĐẤU KIM CƯƠNG
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabToggleBtn, selectedTab === 'shop' && styles.tabToggleBtnActive]}
            onPress={() => setSelectedTab('shop')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabToggleText, selectedTab === 'shop' && styles.tabToggleTextActive]}>
              🛒 CỬA HÀNG ĐÁ QUÝ ({gems} 💎)
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── 2-Column Responsive Layout ── */}
        <View style={styles.layout}>
          {/* Main Column */}
          <View style={styles.mainColumn}>
            {selectedTab === 'league' ? (
              <View style={styles.boardCard}>
                <View style={styles.zoneDividerPromote}>
                  <Text style={styles.zoneDividerText}>▲ KHU VỰC THĂNG HẠNG (TOP 10)</Text>
                </View>

                {LEAGUE_USERS.map((player) => {
                  const isTop3 = player.rank <= 3;
                  const medal = player.rank === 1 ? '🥇' : player.rank === 2 ? '🥈' : player.rank === 3 ? '🥉' : null;

                  return (
                    <React.Fragment key={player.rank}>
                      {player.rank === 11 && (
                        <View style={styles.zoneDividerDemote}>
                          <Text style={styles.zoneDividerDemoteText}>▼ KHU VỰC NGUY HIỂM XUỐNG HẠNG</Text>
                        </View>
                      )}

                      <View
                        style={[
                          styles.playerRow,
                          player.isCurrentUser && styles.playerRowActive,
                        ]}
                      >
                        {/* Rank or Medal */}
                        <View style={styles.rankBox}>
                          {medal ? (
                            <Text style={styles.medalIcon}>{medal}</Text>
                          ) : (
                            <Text style={[styles.rankText, isTop3 && { color: Colors.duo.gold }]}>
                              {player.rank}
                            </Text>
                          )}
                        </View>

                        {/* Avatar */}
                        <View style={[styles.avatarWrap, player.isCurrentUser && styles.avatarWrapYou]}>
                          <Text style={styles.avatarLetter}>{player.avatarLetter}</Text>
                        </View>

                        {/* Name & Streak */}
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.playerName,
                              player.isCurrentUser && styles.playerNameActive,
                            ]}
                            numberOfLines={1}
                          >
                            {player.name}
                          </Text>
                          <View style={styles.playerSubRow}>
                            <Text style={styles.playerStreakText}>🔥 {player.streak} ngày</Text>
                            {player.status === 'promote' && (
                              <Text style={styles.promotePillText}>↑ Thăng Hạng</Text>
                            )}
                          </View>
                        </View>

                        {/* XP */}
                        <Text style={[styles.playerXp, player.isCurrentUser && styles.playerXpActive]}>
                          {player.xp.toLocaleString()} KN
                        </Text>
                      </View>
                    </React.Fragment>
                  );
                })}
              </View>
            ) : (
              /* Shop Items in Main Column */
              <View style={styles.shopGrid}>
                {SHOP_ITEMS.map((item) => (
                  <View key={item.id} style={styles.shopItemCard}>
                    <View style={styles.shopItemTop}>
                      <View style={styles.shopItemIconWrap}>
                        <Text style={{ fontSize: 32 }}>{item.icon}</Text>
                      </View>
                      <View style={styles.shopPriceBadge}>
                        <Text style={{ fontSize: 13 }}>💎</Text>
                        <Text style={styles.shopPriceText}>{item.price}</Text>
                      </View>
                    </View>
                    <Text style={styles.shopItemName}>{item.name}</Text>
                    <Text style={styles.shopItemDesc}>{item.desc}</Text>
                    <TouchableOpacity
                      style={styles.shopBuyBtn}
                      onPress={() => handleBuyItem(item)}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.shopBuyBtnText}>MUA NGAY ({item.price} 💎)</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Right Column */}
          <View style={styles.sideColumn}>
            {/* User League Card */}
            <View style={styles.sideCard}>
              <View style={styles.sideCardHeader}>
                <Text style={{ fontSize: 24 }}>🎖️</Text>
                <Text style={styles.sideCardTitle}>Hạng Của Bạn</Text>
              </View>
              <View style={styles.myRankRow}>
                <Text style={styles.myRankNum}>#3</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.myRankStatus}>Đang ở Khu vực Thăng hạng! 🚀</Text>
                  <Text style={styles.myRankSub}>Hơn hạng 4 là 2.750 KN</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.earnXpBtn}
                onPress={() => router.push('/learn')}
                activeOpacity={0.85}
              >
                <Text style={styles.earnXpBtnText}>HỌC ĐỂ GIỮ HẠNG (+KN)</Text>
              </TouchableOpacity>
            </View>

            {/* Gem Vault Card */}
            <View style={styles.sideCard}>
              <View style={styles.sideCardHeader}>
                <Text style={{ fontSize: 24 }}>💎</Text>
                <Text style={styles.sideCardTitle}>Kho Báu Đá Quý</Text>
              </View>
              <Text style={styles.gemTotalText}>{gems} Đá Quý</Text>
              <Text style={styles.gemSubText}>Kiếm đá quý bằng cách mở rương kho báu cuối mỗi Cửa bài học!</Text>
            </View>

            {/* League Rules Card */}
            <View style={styles.sideCard}>
              <View style={styles.sideCardHeader}>
                <Text style={{ fontSize: 24 }}>📜</Text>
                <Text style={styles.sideCardTitle}>Quy Tắc Giải Đấu</Text>
              </View>
              <Text style={styles.ruleItem}>• Mỗi tuần tính điểm KN kiếm được từ bài học và phòng bấm giờ Timer.</Text>
              <Text style={styles.ruleItem}>• Top 10 tuyển thủ dẫn đầu được thăng hạng giải đấu cao hơn.</Text>
              <Text style={styles.ruleItem}>• Top 3 người về đích nhận thưởng rương kho báu đặc biệt.</Text>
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
  leagueBanner: {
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
  },
  leagueShieldBox: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: 'rgba(28, 176, 246, 0.15)',
    borderWidth: 2,
    borderColor: Colors.duo.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leagueTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  leagueTagBadge: {
    backgroundColor: 'rgba(28, 176, 246, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  leagueTagText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.blue,
    letterSpacing: 0.8,
  },
  countdownText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.duo.gold,
  },
  leagueTitle: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 22,
    fontWeight: '900',
    color: Colors.duo.text,
    marginBottom: 4,
  },
  leagueSubtitle: {
    fontFamily: 'Nunito Sans',
    fontSize: 14,
    color: Colors.duo.textMuted,
    lineHeight: 20,
  },

  // ── Tab Toggle ──
  tabToggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  tabToggleBtn: {
    flex: 1,
    backgroundColor: Colors.duo.card,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  tabToggleBtnActive: {
    backgroundColor: 'rgba(28, 176, 246, 0.12)',
    borderColor: Colors.duo.blue,
    borderBottomColor: Colors.duo.blueDark,
  },
  tabToggleText: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.duo.textMuted,
    letterSpacing: 0.5,
  },
  tabToggleTextActive: {
    color: Colors.duo.blue,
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
    gap: 16,
    ...(Platform.OS === 'web'
      ? {
        position: 'sticky' as any,
        top: Layout.headerHeight + 20,
      }
      : {}),
  },

  // ── Leaderboard Card ──
  boardCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 12,
  },
  zoneDividerPromote: {
    backgroundColor: 'rgba(88, 204, 2, 0.12)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  zoneDividerText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.green,
    letterSpacing: 0.8,
  },
  zoneDividerDemote: {
    backgroundColor: 'rgba(255, 75, 75, 0.12)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginVertical: 8,
  },
  zoneDividerDemoteText: {
    fontSize: 11,
    fontWeight: '900',
    color: Colors.duo.red,
    letterSpacing: 0.8,
  },

  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 4,
  },
  playerRowActive: {
    backgroundColor: 'rgba(88, 204, 2, 0.12)',
    borderWidth: 2,
    borderColor: 'rgba(88, 204, 2, 0.4)',
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.greenDark,
  },
  rankBox: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medalIcon: {
    fontSize: 22,
  },
  rankText: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.duo.textMuted,
  },
  avatarWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#25343E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
  },
  avatarWrapYou: {
    backgroundColor: Colors.duo.green,
    borderColor: '#7FE824',
  },
  avatarLetter: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  playerName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  playerNameActive: {
    color: Colors.duo.green,
    fontWeight: '900',
  },
  playerSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  playerStreakText: {
    fontSize: 11,
    color: Colors.duo.orange,
    fontWeight: '800',
  },
  promotePillText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.duo.green,
  },
  playerXp: {
    fontSize: 14,
    fontWeight: '900',
    color: Colors.duo.gold,
  },
  playerXpActive: {
    color: Colors.duo.green,
    fontSize: 15,
  },

  // ── Shop Grid ──
  shopGrid: {
    gap: 14,
  },
  shopItemCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 18,
    gap: 8,
  },
  shopItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shopItemIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#1E2D38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopPriceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(28, 176, 246, 0.15)',
    borderWidth: 1.5,
    borderColor: Colors.duo.blue,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  shopPriceText: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.duo.blue,
  },
  shopItemName: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  shopItemDesc: {
    fontSize: 13,
    color: Colors.duo.textMuted,
    lineHeight: 18,
  },
  shopBuyBtn: {
    backgroundColor: Colors.duo.green,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.greenDark,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  shopBuyBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },

  // ── Side Column Cards ──
  sideCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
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
  myRankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  myRankNum: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.duo.gold,
  },
  myRankStatus: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.duo.green,
  },
  myRankSub: {
    fontSize: 11,
    color: Colors.duo.textMuted,
  },
  earnXpBtn: {
    backgroundColor: Colors.duo.blue,
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.blueDark,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  earnXpBtnText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  gemTotalText: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.duo.blue,
  },
  gemSubText: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    lineHeight: 18,
  },
  ruleItem: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    lineHeight: 18,
  },
});
