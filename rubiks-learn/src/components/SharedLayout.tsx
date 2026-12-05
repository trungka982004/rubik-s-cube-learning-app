import React from 'react';
import {
  View,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Colors, Layout, Spacing } from '@/constants/designTokens';
import Sidebar from '@/components/Sidebar';
import HeaderBar from '@/components/HeaderBar';

/**
 * SharedLayout
 *
 * Wraps all main screens with the persistent Sidebar (left) + HeaderBar (top).
 * On web desktop: fixed sidebar + fixed header + scrollable content area.
 * On mobile/native: simplified layout (sidebar hidden, header at top).
 *
 * Matches the Stitch design: 3-column layout with
 * Left Rail (256px sidebar) → Center content (flex) → optional right widgets
 */

interface SharedLayoutProps {
  children: React.ReactNode;
  /** If true, hides sidebar and header (for fullscreen views like Onboarding, Lesson) */
  fullscreen?: boolean;
}

export default function SharedLayout({ children, fullscreen = false }: SharedLayoutProps) {
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 1024;
  const isTablet = Platform.OS === 'web' && width >= 768 && width < 1024;

  // Fullscreen mode: no sidebar/header (for lesson view, onboarding, etc.)
  if (fullscreen) {
    return (
      <View style={styles.fullscreenRoot}>
        {children}
      </View>
    );
  }

  // Desktop/Web: Fixed sidebar + header + content area
  if (isDesktop) {
    return (
      <View style={styles.root}>
        {/* Fixed Left Sidebar */}
        <Sidebar />

        {/* Main Area (offset by sidebar width) */}
        <View style={styles.mainArea}>
          {/* Fixed Top Header */}
          <HeaderBar />

          {/* Content Area (offset by header height) */}
          <View style={styles.contentArea}>
            {children}
          </View>
        </View>
      </View>
    );
  }

  // Tablet: smaller sidebar or no sidebar, with header
  if (isTablet) {
    return (
      <View style={styles.root}>
        <View style={styles.mainAreaFull}>
          <HeaderBar />
          <View style={styles.contentAreaNoSidebar}>
            {children}
          </View>
        </View>
      </View>
    );
  }

  // Mobile: no sidebar, simplified header, bottom-nav friendly
  return (
    <View style={styles.root}>
      <HeaderBar />
      <View style={styles.contentAreaMobile}>
        {children}
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.duo.bg,
    flexDirection: 'row',
  },

  fullscreenRoot: {
    flex: 1,
    backgroundColor: Colors.duo.bg,
  },

  // ── Desktop: Main area offset by sidebar ──
  mainArea: {
    flex: 1,
    ...(Platform.OS === 'web' ? {
      marginLeft: Layout.sidebarWidth,
    } : {}),
  },

  contentArea: {
    flex: 1,
    ...(Platform.OS === 'web' ? {
      marginTop: Layout.headerHeight,
    } : {}),
  },

  // ── Tablet: No sidebar ──
  mainAreaFull: {
    flex: 1,
  },

  contentAreaNoSidebar: {
    flex: 1,
    ...(Platform.OS === 'web' ? {
      marginTop: Layout.headerHeight,
    } : {}),
  },

  // ── Mobile: Simple stack ──
  contentAreaMobile: {
    flex: 1,
  },
});
