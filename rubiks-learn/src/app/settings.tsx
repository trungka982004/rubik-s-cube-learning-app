import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, Switch, TouchableOpacity } from 'react-native';
import SharedLayout from '@/components/SharedLayout';
import { Colors, Spacing, Radius, Layout } from '@/constants/designTokens';

export default function SettingsScreen() {
  const [isSmartCubeConnected, setIsSmartCubeConnected] = useState(true);
  const [notifications, setNotifications] = useState(true);

  return (
    <SharedLayout>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>Settings & Hardware</Text>
        
        {/* Hardware Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Smart Cube Configuration</Text>
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingName}>Connect Smart Cube (Bluetooth)</Text>
              <Text style={styles.settingDesc}>Pair your GAN or MoYu smart cube for real-time tracking.</Text>
            </View>
            <Switch 
              value={isSmartCubeConnected} 
              onValueChange={setIsSmartCubeConnected} 
              trackColor={{ true: Colors.primaryContainer, false: Colors.surfaceContainerHigh }}
            />
          </View>
          {isSmartCubeConnected && (
            <View style={styles.connectedDevice}>
              <Text style={{ fontSize: 24 }}>Bluetooth_Cube_AB12</Text>
              <Text style={styles.connectedText}>Connected (Battery: 84%)</Text>
              <TouchableOpacity style={styles.disconnectBtn}>
                <Text style={styles.disconnectBtnText}>Disconnect</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Preferences Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingName}>Daily Practice Reminders</Text>
              <Text style={styles.settingDesc}>Receive a notification to keep your streak alive.</Text>
            </View>
            <Switch 
              value={notifications} 
              onValueChange={setNotifications} 
              trackColor={{ true: Colors.primaryContainer, false: Colors.surfaceContainerHigh }}
            />
          </View>
        </View>

        {/* Account Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity style={styles.dangerBtn}>
            <Text style={styles.dangerBtnText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SharedLayout>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, maxWidth: 600, ...(Platform.OS === 'web' ? { marginHorizontal: 'auto' as any, width: '100%' as any } : {}) },
  pageTitle: { fontFamily: 'Rubik', fontSize: 32, fontWeight: '800', color: Colors.onSurface, marginBottom: Spacing.xl, letterSpacing: -0.5 },
  
  card: { backgroundColor: Colors.surfaceContainerLowest, borderRadius: Radius.xxl, padding: Spacing.lg, borderWidth: 2, borderColor: Colors.surfaceContainerHigh, borderBottomWidth: 5, borderBottomColor: Colors.surfaceDim, marginBottom: Spacing.lg },
  sectionTitle: { fontFamily: 'Rubik', fontSize: 18, fontWeight: '700', color: Colors.onSurface, marginBottom: Spacing.md },
  
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm },
  settingName: { fontFamily: 'Nunito Sans', fontSize: 16, fontWeight: '700', color: Colors.onSurface },
  settingDesc: { fontFamily: 'Nunito Sans', fontSize: 14, color: Colors.onSurfaceVariant, maxWidth: 280, marginTop: 2 },
  
  connectedDevice: { marginTop: Spacing.md, padding: Spacing.md, backgroundColor: 'rgba(88, 204, 2, 0.1)', borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.primaryContainer },
  connectedText: { fontFamily: 'Nunito Sans', fontSize: 14, color: Colors.primary, fontWeight: '700', marginVertical: 8 },
  disconnectBtn: { backgroundColor: Colors.surfaceContainerLowest, paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.md, alignSelf: 'flex-start' },
  disconnectBtnText: { fontFamily: 'Rubik', fontSize: 13, fontWeight: '700', color: Colors.error },

  dangerBtn: { paddingVertical: Spacing.sm },
  dangerBtnText: { fontFamily: 'Rubik', fontSize: 16, fontWeight: '700', color: Colors.error },
});
