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

interface FaceDef {
  code: string;
  name: string;
  vietnamese: string;
  colorName: string;
  hex: string;
  desc: string;
  opposite: string;
}

const FACES: FaceDef[] = [
  { code: 'U', name: 'Up', vietnamese: 'Mặt Trên', colorName: 'Vàng / Trắng', hex: '#FACC15', desc: 'Mặt trên đỉnh của khối nhìn từ trực diện', opposite: 'D (Down)' },
  { code: 'D', name: 'Down', vietnamese: 'Mặt Dưới (Đáy)', colorName: 'Trắng / Vàng', hex: '#F8FAFC', desc: 'Mặt đáy úp xuống dưới bàn', opposite: 'U (Up)' },
  { code: 'F', name: 'Front', vietnamese: 'Mặt Trước', colorName: 'Xanh Lá', hex: '#22C55E', desc: 'Mặt đối diện trực tiếp tầm mắt người xoay', opposite: 'B (Back)' },
  { code: 'B', name: 'Back', vietnamese: 'Mặt Sau', colorName: 'Xanh Dương', hex: '#3B82F6', desc: 'Mặt phía sau lưng khuất tầm nhìn', opposite: 'F (Front)' },
  { code: 'R', name: 'Right', vietnamese: 'Mặt Phải', colorName: 'Đỏ', hex: '#EF4444', desc: 'Mặt bên tay phải của cuber', opposite: 'L (Left)' },
  { code: 'L', name: 'Left', vietnamese: 'Mặt Trái', colorName: 'Cam', hex: '#F97316', desc: 'Mặt bên tay trái của cuber', opposite: 'R (Right)' },
];

interface TriggerDef {
  name: string;
  notation: string;
  count: string;
  desc: string;
  tag: string;
}

const ESSENTIAL_TRIGGERS: TriggerDef[] = [
  { name: 'Sexy Move', notation: "R   U   R'   U'", count: '4 Moves', desc: 'Thuật toán nền tảng quan trọng nhất thế giới Rubik. Lặp đúng 6 lần sẽ đưa khối trở lại trạng thái ban đầu!', tag: 'KINH ĐIỂN' },
  { name: 'Left Trigger', notation: "L'   U'   L   U", count: '4 Moves', desc: 'Bản sao đối xứng tay trái của Sexy Move, dùng chèn cặp góc hoặc cạnh F2L bên trái.', tag: 'TAY TRÁI' },
  { name: 'Sledgehammer', notation: "R'   F   R   F'", count: '4 Moves', desc: 'Chèn góc và định hướng cạnh vàng cực nhanh mà không cần xoay cả khối.', tag: 'NÂNG CAO' },
  { name: 'Sune (OLL 27)', notation: "R   U   R'   U   R   U2   R'", count: '7 Moves', desc: 'Phủ vàng toàn bộ mặt trên khi đã có dấu cộng vàng và 1 góc chuẩn (hình con cá).', tag: 'OLL' },
  { name: 'T-Perm (PLL)', notation: "R U R' U' R' F R2 U' R' U' R U R' F'", count: '14 Moves', desc: 'Hoán vị 2 góc và 2 cạnh bên cạnh nhau. Thuật toán PLL phổ biến nhất trong mọi giải thi đấu!', tag: 'PLL' },
];

export default function ExploreScreen() {
  const [activeFace, setActiveFace] = useState<FaceDef>(FACES[0]);

  return (
    <SharedLayout>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner */}
        <View style={styles.headerBanner}>
          <View style={styles.headerIconWrap}>
            <Text style={{ fontSize: 36 }}>🔤</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Sổ Tay Ký Hiệu & Fingertricks</Text>
            <Text style={styles.headerSubtitle}>
              Bảng tra cứu quy ước chuẩn WCA (World Cube Association) và các bộ Trigger kinh điển!
            </Text>
          </View>
          <TouchableOpacity
            style={styles.practiceCtaBtn}
            onPress={() => router.push('/practice')}
            activeOpacity={0.85}
          >
            <Text style={styles.practiceCtaBtnText}>LUYỆN TẬP GYM ➔</Text>
          </TouchableOpacity>
        </View>

        {/* ── 2-Column Responsive Layout ── */}
        <View style={styles.layout}>
          {/* Main Column */}
          <View style={styles.mainColumn}>
            {/* 1. 6 Faces Interactive Guide */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>1. Quy Ước 6 Mặt Khối Rubik (WCA)</Text>
                <Text style={styles.cardSub}>Nhấn vào từng mặt để xem chi tiết</Text>
              </View>

              {/* Face Tabs */}
              <View style={styles.faceTabsRow}>
                {FACES.map((face) => {
                  const isActive = activeFace.code === face.code;
                  return (
                    <TouchableOpacity
                      key={face.code}
                      style={[
                        styles.faceTabBtn,
                        isActive && { borderColor: face.hex, backgroundColor: `${face.hex}25` },
                      ]}
                      onPress={() => setActiveFace(face)}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.faceColorDot, { backgroundColor: face.hex }]} />
                      <Text style={[styles.faceTabCode, isActive && { color: face.hex }]}>
                        {face.code}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Active Face Preview Card */}
              <View style={[styles.faceDetailBox, { borderColor: activeFace.hex }]}>
                <View style={styles.faceDetailTop}>
                  <View style={[styles.faceAvatar, { backgroundColor: activeFace.hex }]}>
                    <Text style={styles.faceAvatarText}>{activeFace.code}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.faceDetailTitle}>
                      Mặt {activeFace.code} • {activeFace.vietnamese} ({activeFace.name})
                    </Text>
                    <Text style={styles.faceDetailColor}>Màu chuẩn: {activeFace.colorName}</Text>
                  </View>
                </View>
                <Text style={styles.faceDetailDesc}>{activeFace.desc}</Text>
                <View style={styles.faceOppositePill}>
                  <Text style={styles.faceOppositeText}>
                    Mặt đối diện: <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>{activeFace.opposite}</Text>
                  </Text>
                </View>
              </View>
            </View>

            {/* 2. Clockwise & Counter-Clockwise Conventions */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>2. Chiều Xoay & Ký Hiệu Phẩy (Prime)</Text>
              <View style={styles.conventionGrid}>
                {[
                  { notation: 'X', name: 'Xoay Thuận Chiều', desc: 'Xoay 90° cùng chiều kim đồng hồ khi nhìn thẳng vào mặt đó.', color: Colors.duo.green },
                  { notation: "X'", name: "Xoay Ngược Chiều (Prime)", desc: "Có dấu nháy đơn ' sau chữ cái: Xoay 90° ngược chiều kim đồng hồ.", color: Colors.duo.blue },
                  { notation: 'X2', name: 'Xoay 180° (Double Move)', desc: 'Xoay nửa vòng 180° (quay 2 lần theo bất kỳ chiều nào).', color: Colors.duo.gold },
                ].map((item, i) => (
                  <View key={i} style={styles.conventionBox}>
                    <View style={[styles.conventionBadge, { backgroundColor: `${item.color}20`, borderColor: item.color }]}>
                      <Text style={[styles.conventionNotation, { color: item.color }]}>{item.notation}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.conventionName}>{item.name}</Text>
                      <Text style={styles.conventionDesc}>{item.desc}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* 3. Essential Triggers */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>3. Các Bộ Trigger Thần Thánh Cần Thuộc Lòng</Text>
              <View style={styles.triggerList}>
                {ESSENTIAL_TRIGGERS.map((t, idx) => (
                  <View key={idx} style={styles.triggerCard}>
                    <View style={styles.triggerTop}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={styles.triggerName}>{t.name}</Text>
                        <View style={styles.triggerTagBadge}>
                          <Text style={styles.triggerTagBadgeText}>{t.tag}</Text>
                        </View>
                      </View>
                      <Text style={styles.triggerCount}>{t.count}</Text>
                    </View>

                    {/* Formula Keycap Block */}
                    <View style={styles.triggerFormulaBox}>
                      <Text style={styles.triggerFormulaText}>{t.notation}</Text>
                    </View>

                    <Text style={styles.triggerDesc}>{t.desc}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Right Column: Slice & Cube Rotations */}
          <View style={styles.sideColumn}>
            {/* Cube Rotations */}
            <View style={styles.sideCard}>
              <Text style={styles.sideCardTitle}>🔄 Xoay Toàn Bộ Khối (x, y, z)</Text>
              <Text style={styles.sideCardSub}>Xoay cả khối trên không gian không làm thay đổi các mặt:</Text>
              
              <View style={styles.sliceRow}>
                <View style={styles.sliceBadge}><Text style={styles.sliceBadgeText}>x</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sliceName}>Theo trục R</Text>
                  <Text style={styles.sliceDesc}>Xoay khối hướng lên trên</Text>
                </View>
              </View>

              <View style={styles.sliceRow}>
                <View style={styles.sliceBadge}><Text style={styles.sliceBadgeText}>y</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sliceName}>Theo trục U</Text>
                  <Text style={styles.sliceDesc}>Xoay khối sang bên trái</Text>
                </View>
              </View>

              <View style={styles.sliceRow}>
                <View style={styles.sliceBadge}><Text style={styles.sliceBadgeText}>z</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sliceName}>Theo trục F</Text>
                  <Text style={styles.sliceDesc}>Nghiêng khối thuận chiều kim đồng hồ</Text>
                </View>
              </View>
            </View>

            {/* Slice Moves */}
            <View style={styles.sideCard}>
              <Text style={styles.sideCardTitle}>⚡ Xoay Tầng Giữa (M, E, S)</Text>
              <Text style={styles.sideCardSub}>Áp dụng cho các công thức H-Perm, Z-Perm tốc độ:</Text>

              <View style={styles.sliceRow}>
                <View style={[styles.sliceBadge, { borderColor: Colors.duo.gold }]}><Text style={[styles.sliceBadgeText, { color: Colors.duo.gold }]}>M</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sliceName}>Middle Slice</Text>
                  <Text style={styles.sliceDesc}>Tầng giữa L & R, xoay theo chiều L</Text>
                </View>
              </View>

              <View style={styles.sliceRow}>
                <View style={[styles.sliceBadge, { borderColor: Colors.duo.blue }]}><Text style={[styles.sliceBadgeText, { color: Colors.duo.blue }]}>E</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sliceName}>Equator Slice</Text>
                  <Text style={styles.sliceDesc}>Tầng giữa U & D, xoay theo chiều D</Text>
                </View>
              </View>

              <View style={styles.sliceRow}>
                <View style={[styles.sliceBadge, { borderColor: Colors.duo.green }]}><Text style={[styles.sliceBadgeText, { color: Colors.duo.green }]}>S</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sliceName}>Standing Slice</Text>
                  <Text style={styles.sliceDesc}>Tầng giữa F & B, xoay theo chiều F</Text>
                </View>
              </View>
            </View>

            {/* Color Scheme Reminder */}
            <View style={styles.sideCard}>
              <Text style={styles.sideCardTitle}>🎨 Quy Tắc Màu Đối Xứng</Text>
              <Text style={styles.ruleItem}>• <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>Trắng</Text> luôn đối diện <Text style={{ color: Colors.duo.gold, fontWeight: '900' }}>Vàng</Text></Text>
              <Text style={styles.ruleItem}>• <Text style={{ color: Colors.duo.green, fontWeight: '900' }}>Xanh Lá</Text> luôn đối diện <Text style={{ color: Colors.duo.blue, fontWeight: '900' }}>Xanh Dương</Text></Text>
              <Text style={styles.ruleItem}>• <Text style={{ color: Colors.duo.orange, fontWeight: '900' }}>Cam</Text> luôn đối diện <Text style={{ color: Colors.duo.red, fontWeight: '900' }}>Đỏ</Text></Text>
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
    backgroundColor: 'rgba(28, 176, 246, 0.15)',
    borderWidth: 2,
    borderColor: Colors.duo.blue,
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
  practiceCtaBtn: {
    backgroundColor: Colors.duo.green,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.greenDark,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  practiceCtaBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.8,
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
    marginBottom: 4,
  },
  cardTitle: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 18,
    fontWeight: '900',
    color: Colors.duo.text,
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 13,
    color: Colors.duo.textMuted,
  },

  // Face Tabs
  faceTabsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  faceTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: '#16232B',
    borderWidth: 2,
    borderColor: Colors.duo.border,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  faceColorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  faceTabCode: {
    fontFamily: 'Rubik',
    fontSize: 14,
    fontWeight: '900',
    color: Colors.duo.textMuted,
  },

  // Face Detail
  faceDetailBox: {
    backgroundColor: '#141F25',
    borderRadius: 18,
    borderWidth: 2,
    padding: 18,
    gap: 10,
  },
  faceDetailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  faceAvatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceAvatarText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#000000',
  },
  faceDetailTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  faceDetailColor: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    marginTop: 2,
  },
  faceDetailDesc: {
    fontSize: 14,
    color: Colors.duo.text,
    lineHeight: 20,
  },
  faceOppositePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  faceOppositeText: {
    fontSize: 11,
    color: Colors.duo.textMuted,
  },

  // Convention Grid
  conventionGrid: {
    gap: 12,
  },
  conventionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#141F25',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    padding: 14,
  },
  conventionBadge: {
    width: 52,
    height: 52,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conventionNotation: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 20,
    fontWeight: '900',
  },
  conventionName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  conventionDesc: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    marginTop: 2,
    lineHeight: 18,
  },

  // Triggers
  triggerList: {
    gap: 14,
  },
  triggerCard: {
    backgroundColor: '#141F25',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    padding: 16,
    gap: 10,
  },
  triggerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  triggerName: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  triggerTagBadge: {
    backgroundColor: 'rgba(88, 204, 2, 0.15)',
    borderWidth: 1,
    borderColor: Colors.duo.green,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  triggerTagBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.duo.green,
  },
  triggerCount: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.gold,
  },
  triggerFormulaBox: {
    backgroundColor: '#0F171D',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.duo.border,
    alignItems: 'center',
  },
  triggerFormulaText: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 18,
    fontWeight: '900',
    color: Colors.duo.gold,
    letterSpacing: 3,
  },
  triggerDesc: {
    fontSize: 13,
    color: Colors.duo.textMuted,
    lineHeight: 18,
  },

  // ── Side Cards ──
  sideCard: {
    backgroundColor: Colors.duo.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 5,
    borderBottomColor: Colors.duo.cardBevel,
    padding: 20,
    gap: 12,
  },
  sideCardTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.duo.text,
  },
  sideCardSub: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    lineHeight: 16,
  },
  sliceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  sliceBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#16232B',
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliceBadgeText: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier',
    fontSize: 16,
    fontWeight: '900',
    color: Colors.duo.blue,
  },
  sliceName: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  sliceDesc: {
    fontSize: 11,
    color: Colors.duo.textMuted,
  },
  ruleItem: {
    fontSize: 12,
    color: Colors.duo.textMuted,
    lineHeight: 20,
  },
});
