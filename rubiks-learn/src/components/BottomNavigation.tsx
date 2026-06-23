import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';

interface BottomNavItem {
  label: string;
  icon: string;
  route: string;
}

interface BottomNavigationProps {
  activeRoute: string;
}

const NAV_ITEMS: BottomNavItem[] = [
  { label: 'Home', icon: '🏠', route: '/' },
  { label: 'Lessons', icon: '📚', route: '/lessons' },
  { label: 'Practice', icon: '⏱️', route: '/practice' },
  { label: 'Achievements', icon: '🏆', route: '/achievements' },
  { label: 'Profile', icon: '👤', route: '/profile' },
];

export default function BottomNavigation({ activeRoute }: BottomNavigationProps) {
  return (
    <View style={styles.container}>
      {NAV_ITEMS.map((item) => (
        <TouchableOpacity
          key={item.route}
          style={[
            styles.navItem,
            activeRoute === item.route && styles.navItemActive,
          ]}
          onPress={() => router.push(item.route as any)}
        >
          <Text style={styles.icon}>{item.icon}</Text>
          <Text
            style={[
              styles.label,
              activeRoute === item.route && styles.labelActive,
            ]}
          >
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingBottom: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  navItemActive: {
    borderTopWidth: 3,
    borderTopColor: '#FF6B9D',
  },
  icon: {
    fontSize: 24,
    marginBottom: 4,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: '#666',
  },
  labelActive: {
    color: '#FF6B9D',
  },
});
