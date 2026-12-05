import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Image,
} from 'react-native';
import { router, usePathname } from 'expo-router';
import { Colors, Layout, Spacing, Radius } from '@/constants/designTokens';

// Mascot Owl
const RUBIK_OWL_ASSET = require('../../assets/images/rubik_mascot_owl.png');

interface NavItemDef {
  label: string;
  icon: string;
  materialIcon: string;
  route: string;
}

const NAV_ITEMS: NavItemDef[] = [
  { label: 'HOME', icon: '🏠', materialIcon: 'home', route: '/' },
  { label: 'LEARN', icon: '🧊', materialIcon: 'view_in_ar', route: '/learn' },
  { label: 'NOTATION', icon: '🔤', materialIcon: 'menu_book', route: '/explore' },
  { label: 'PRACTICE', icon: '🎯', materialIcon: 'fitness_center', route: '/practice' },
  { label: 'TIMER', icon: '⏱️', materialIcon: 'timer', route: '/timer' },
  { label: 'STATISTICS', icon: '📊', materialIcon: 'bar_chart', route: '/statistics' },
  { label: 'LEADERBOARD', icon: '🏆', materialIcon: 'military_tech', route: '/leaderboard' },
  { label: 'PROFILE', icon: '👤', materialIcon: 'account_circle', route: '/profile' },
];

function MaterialIcon({
  name,
  size = 22,
  color,
  filled = false,
}: {
  name: string;
  size?: number;
  color?: string;
  filled?: boolean;
}) {
  if (Platform.OS === 'web') {
    return (
      <span
        className={`material-symbols-outlined${filled ? ' filled' : ''}`}
        style={{
          fontSize: size,
          color: color || Colors.duo.textMuted,
          userSelect: 'none' as any,
          transition: 'color 0.15s ease',
        }}
      >
        {name}
      </span>
    );
  }
  return null;
}

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (route: string) => {
    if (route === '/') return pathname === '/' || pathname === '/index';
    return pathname.startsWith(route);
  };

  return (
    <View style={styles.container}>
      {/* ── Top Section: Logo + Nav ── */}
      <View style={styles.topSection}>
        {/* Brand Logo */}
        <TouchableOpacity
          style={styles.logoRow}
          onPress={() => router.push('/')}
          activeOpacity={0.8}
        >
          <View style={styles.logoIcon}>
            <Text style={{ fontSize: 24 }}>🧩</Text>
          </View>
          <Text style={styles.logoText}>cubilingo</Text>
          <View style={styles.cubeBadge}>
            <Text style={styles.cubeBadgeText}>3x3</Text>
          </View>
        </TouchableOpacity>

        {/* Navigation List */}
        <View style={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.route);
            return (
              <TouchableOpacity
                key={item.route}
                style={[styles.navItem, active && styles.navItemActive]}
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.75}
              >
                {Platform.OS === 'web' ? (
                  <MaterialIcon
                    name={item.materialIcon}
                    size={22}
                    color={active ? Colors.duo.blue : Colors.duo.textMuted}
                    filled={active}
                  />
                ) : (
                  <Text style={[styles.navIcon, active && styles.navIconActive]}>
                    {item.icon}
                  </Text>
                )}
                <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* ── Middle/Bottom: Super Promo Widget ── */}
      <View style={styles.bottomSection}>
        <View style={styles.promoCard}>
          <View style={styles.promoHeader}>
            <View style={styles.promoBadge}>
              <Text style={styles.promoBadgeText}>SUPER</Text>
            </View>
            <Image
              source={RUBIK_OWL_ASSET}
              style={styles.promoMascot}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.promoTitle}>Rubik Super Pro</Text>
          <Text style={styles.promoSub}>Mở khóa 57 OLL, 21 PLL & phân tích 3D AI</Text>
          <TouchableOpacity
            style={styles.promoBtn}
            onPress={() => router.push('/leaderboard')}
            activeOpacity={0.85}
          >
            <Text style={styles.promoBtnText}>THỬ 7 NGÀY MIỄN PHÍ</Text>
          </TouchableOpacity>
        </View>

        {/* Level Status Pill */}
        <View style={styles.levelBadge}>
          <View style={styles.levelBadgeLeft}>
            <Text style={{ fontSize: 16 }}>⭐</Text>
            <Text style={styles.levelText}>Speedcuber Lvl 18</Text>
          </View>
          <View style={styles.cfopPill}>
            <Text style={styles.cfopPillText}>CFOP</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: Layout.sidebarWidth,
    height: '100%' as any,
    backgroundColor: Colors.duo.sidebarBg,
    borderRightWidth: 2,
    borderRightColor: Colors.duo.border,
    paddingHorizontal: 14,
    paddingVertical: 18,
    justifyContent: 'space-between',
    ...(Platform.OS === 'web'
      ? {
          position: 'fixed' as any,
          left: 0,
          top: 0,
          zIndex: 50,
          boxShadow: '2px 0 12px rgba(0,0,0,0.25)' as any,
        }
      : {}),
  },

  topSection: {
    gap: 16,
  },

  // ── Brand Logo ──
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  logoIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.8,
    color: Colors.duo.green,
    textTransform: 'lowercase',
  },
  cubeBadge: {
    backgroundColor: 'rgba(88, 204, 2, 0.15)',
    borderWidth: 1.5,
    borderColor: Colors.duo.green,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  cubeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.duo.green,
  },

  // ── Navigation ──
  navList: {
    gap: 4,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  navItemActive: {
    backgroundColor: 'rgba(28, 176, 246, 0.12)',
    borderColor: 'rgba(24, 153, 214, 0.45)',
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.blueDark,
  },
  navIcon: {
    fontSize: 20,
    opacity: 0.6,
  },
  navIconActive: {
    opacity: 1,
  },
  navLabel: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: Colors.duo.textMuted,
  },
  navLabelActive: {
    color: Colors.duo.blue,
  },

  // ── Bottom Promo & Level ──
  bottomSection: {
    gap: 12,
  },
  promoCard: {
    backgroundColor: Colors.duo.card,
    borderWidth: 2,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 4,
    borderBottomColor: Colors.duo.cardBevel,
    borderRadius: 16,
    padding: 12,
  },
  promoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  promoBadge: {
    backgroundColor: 'rgba(255, 200, 0, 0.2)',
    borderWidth: 1,
    borderColor: Colors.duo.gold,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  promoBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.duo.gold,
    letterSpacing: 0.8,
  },
  promoMascot: {
    width: 38,
    height: 38,
  },
  promoTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.duo.text,
    marginBottom: 2,
  },
  promoSub: {
    fontSize: 10,
    color: Colors.duo.textMuted,
    lineHeight: 14,
    marginBottom: 8,
  },
  promoBtn: {
    backgroundColor: '#3B82F6',
    borderBottomWidth: 3,
    borderBottomColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  promoBtnText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },

  // ── Level Badge ──
  levelBadge: {
    backgroundColor: Colors.duo.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.cardBevel,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  levelBadgeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  levelText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.duo.text,
  },
  cfopPill: {
    backgroundColor: 'rgba(88, 204, 2, 0.18)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  cfopPillText: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.duo.green,
  },
});
