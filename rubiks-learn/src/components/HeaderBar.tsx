import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, Spacing, Radius, Bevel, Layout } from '@/constants/designTokens';
import useGameStore from '@/store/gameStore';

function MaterialIcon({
  name,
  size = 20,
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
        }}
      >
        {name}
      </span>
    );
  }
  return null;
}

function StatChip({
  icon,
  materialIcon,
  value,
  color,
  onPress,
}: {
  icon: string;
  materialIcon: string;
  value: string | number;
  color: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.statChip}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {Platform.OS === 'web' ? (
        <MaterialIcon name={materialIcon} size={18} color={color} filled />
      ) : (
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      )}
      <Text style={[styles.statChipValue, { color }]}>{value}</Text>
    </TouchableOpacity>
  );
}

export default function HeaderBar() {
  const { user, hearts } = useGameStore();

  return (
    <View style={styles.container}>
      <View style={styles.inner}>
        {/* Left: Active Course / Quest Indicator */}
        <TouchableOpacity
          style={styles.coursePill}
          onPress={() => router.push('/learn')}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: 20 }}>🧊</Text>
          <View>
            <Text style={styles.courseSubtitle}>KHÓA HỌC HIỆN TẠI</Text>
            <Text style={styles.courseTitle}>Rubik 3x3 CFOP</Text>
          </View>
        </TouchableOpacity>

        {/* Right: Gamification Chips + Avatar */}
        <View style={styles.rightSection}>
          {/* Streak Fire Chip */}
          <StatChip
            icon="🔥"
            materialIcon="local_fire_department"
            value={user?.streak ?? 14}
            color={Colors.duo.orange}
            onPress={() => router.push('/profile')}
          />

          {/* Cyan Gems */}
          <StatChip
            icon="💎"
            materialIcon="diamond"
            value="5,420"
            color={Colors.duo.blue}
            onPress={() => router.push('/leaderboard')}
          />

          {/* Red Hearts / Lives */}
          <StatChip
            icon="❤️"
            materialIcon="favorite"
            value={`${hearts ?? 5}/5`}
            color={Colors.duo.red}
            onPress={() => router.push('/learn')}
          />

          {/* Profile Avatar */}
          <TouchableOpacity
            style={styles.avatarWrap}
            onPress={() => router.push('/profile')}
            activeOpacity={0.8}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.username?.charAt(0).toUpperCase() ?? 'S'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: Layout.headerHeight,
    backgroundColor: Colors.duo.headerBg,
    borderBottomWidth: 2,
    borderBottomColor: Colors.duo.border,
    ...(Platform.OS === 'web'
      ? {
          position: 'fixed' as any,
          top: 0,
          left: Layout.sidebarWidth,
          right: 0,
          zIndex: 40,
          backdropFilter: 'blur(12px)' as any,
          WebkitBackdropFilter: 'blur(12px)' as any,
          boxShadow: '0 2px 10px rgba(0,0,0,0.2)' as any,
        }
      : {}),
  },

  inner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },

  // ── Left: Course Pill ──
  coursePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1.5,
    borderColor: Colors.duo.border,
  },
  courseSubtitle: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.duo.green,
    letterSpacing: 0.8,
  },
  courseTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.duo.text,
  },

  // ── Right: Stat Chips ──
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.duo.card,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.duo.cardBorder,
    borderBottomWidth: 3,
    borderBottomColor: Colors.duo.cardBevel,
  },
  statChipValue: {
    fontFamily: Platform.OS === 'web' ? 'Rubik, Nunito, sans-serif' : 'Rubik',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  // ── Avatar ──
  avatarWrap: {
    paddingLeft: 4,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.duo.green,
    borderWidth: 2,
    borderColor: '#7FE824',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.duo.green,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});
