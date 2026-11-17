import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/designTokens';

interface BottomNavigationProps {
  activeRoute: string;
}

const NAV_ITEMS = [
  { label: 'HOME', icon: '🏠', route: '/' },
  { label: 'HỌC', icon: '🧊', route: '/learn' },
  { label: 'KÝ TỰ', icon: '🔤', route: '/explore' },
  { label: 'LUYỆN TẬP', icon: '🎯', route: '/practice' },
  { label: 'BẢNG ĐIỂM', icon: '🏆', route: '/leaderboard' },
  { label: 'HỒ SƠ', icon: '👤', route: '/profile' },
];

export default function BottomNavigation({ activeRoute }: BottomNavigationProps) {
  return (
    <View style={styles.container}>
      {NAV_ITEMS.map((item) => {
        const isActive = activeRoute === item.route || (item.route === '/' && activeRoute === '/index');
        return (
          <TouchableOpacity
            key={item.route}
            style={styles.navItem}
            onPress={() => router.push(item.route as any)}
            activeOpacity={0.7}
          >
            {isActive && <View style={styles.activePill} />}
            <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
              <Text style={[styles.icon, isActive && styles.iconActive]}>
                {item.icon}
              </Text>
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.duo.sidebarBg,
    borderTopWidth: 2,
    borderTopColor: Colors.duo.border,
    paddingBottom: Platform.OS === 'web' ? 8 : 20,
    paddingTop: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 20,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: -6,
    width: 32,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: Colors.duo.green,
  },
  iconWrap: {
    width: 38,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  iconWrapActive: {
    backgroundColor: 'rgba(88,204,2,0.15)',
  },
  icon: {
    fontSize: 20,
    opacity: 0.5,
  },
  iconActive: {
    opacity: 1,
  },
  label: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.duo.textMuted,
    letterSpacing: 0.5,
  },
  labelActive: {
    color: Colors.duo.green,
  },
});
