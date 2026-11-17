import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { Colors, Spacing, Radius, Layout } from '@/constants/designTokens';
import { router } from 'expo-router';
import useGameStore from '@/store/gameStore';

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const [experience, setExperience] = useState<string | null>(null);
  const [goal, setGoal] = useState<string | null>(null);

  const { setUser } = useGameStore();

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Save settings and finish
      router.replace('/');
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.card}>
            <Text style={styles.logo}>🧩</Text>
            <Text style={styles.title}>Welcome to CubiLingo</Text>
            <Text style={styles.subtitle}>
              Your personal Rubik's Cube learning journey starts here. Let's get you set up!
            </Text>
          </View>
        );
      case 1:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>How much do you know about Rubik's Cubes?</Text>
            <View style={styles.optionsList}>
              {[
                { id: 'beginner', title: 'Total Beginner', emoji: '🐣' },
                { id: 'some', title: 'I know a few moves', emoji: '🤔' },
                { id: 'solve', title: 'I can solve it', emoji: '😎' },
                { id: 'speed', title: 'I am a speedcuber', emoji: '🚀' },
              ].map(opt => (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.optionBtn, experience === opt.id && styles.optionBtnSelected]}
                  onPress={() => setExperience(opt.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                  <Text style={[styles.optionTitle, experience === opt.id && styles.optionTitleSelected]}>{opt.title}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case 2:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>What's your daily practice goal?</Text>
            <View style={styles.optionsList}>
              {[
                { id: 'casual', title: 'Casual', desc: '5 min / day' },
                { id: 'regular', title: 'Regular', desc: '10 min / day' },
                { id: 'serious', title: 'Serious', desc: '15 min / day' },
                { id: 'intense', title: 'Intense', desc: '30 min / day' },
              ].map(opt => (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.optionBtn, goal === opt.id && styles.optionBtnSelected]}
                  onPress={() => setGoal(opt.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionTitle, goal === opt.id && styles.optionTitleSelected]}>{opt.title}</Text>
                  <Text style={[styles.optionDesc, goal === opt.id && styles.optionDescSelected]}>{opt.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case 3:
        return (
          <View style={styles.card}>
            <Text style={styles.logo}>✨</Text>
            <Text style={styles.title}>You're all set!</Text>
            <Text style={styles.subtitle}>
              We've customized your learning path. Get ready to master the cube!
            </Text>
          </View>
        );
      default:
        return null;
    }
  };

  const isNextDisabled = (step === 1 && !experience) || (step === 2 && !goal);

  return (
    <View style={styles.root}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${(step / 3) * 100}%` }]} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {renderStepContent()}
        
        <TouchableOpacity
          style={[styles.ctaButton, isNextDisabled && styles.ctaButtonDisabled]}
          onPress={handleNext}
          activeOpacity={0.88}
          disabled={isNextDisabled}
        >
          <Text style={styles.ctaText}>{step === 3 ? 'START LEARNING' : 'CONTINUE'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.surface },
  progressContainer: {
    height: 12, backgroundColor: Colors.surfaceContainerHigh, width: '100%' as any,
  },
  progressBar: {
    height: '100%' as any, backgroundColor: Colors.primaryContainer,
  },
  scroll: { flex: 1 },
  content: {
    flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.lg,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest, borderRadius: Radius.xxl,
    padding: Spacing.xl, alignItems: 'center', maxWidth: 480,
    width: '100%' as any, borderWidth: 2, borderColor: Colors.surfaceContainerHigh,
    borderBottomWidth: 6, borderBottomColor: Colors.surfaceDim, gap: Spacing.md,
  },
  logo: { fontSize: 72, marginBottom: Spacing.sm },
  title: {
    fontFamily: 'Rubik', fontSize: 24, fontWeight: '700', lineHeight: 32,
    color: Colors.onSurface, textAlign: 'center', marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: 'Nunito Sans', fontSize: 16, fontWeight: '600', lineHeight: 24,
    color: Colors.onSurfaceVariant, textAlign: 'center', maxWidth: 360,
  },
  optionsList: { width: '100%' as any, gap: Spacing.sm },
  optionBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.lg, borderRadius: Radius.xl, borderWidth: 2,
    borderColor: Colors.surfaceContainerHigh, backgroundColor: Colors.surfaceContainerLowest,
    borderBottomWidth: 4, borderBottomColor: Colors.surfaceDim,
  },
  optionBtnSelected: {
    backgroundColor: 'rgba(88, 204, 2, 0.1)', borderColor: Colors.primaryContainer,
    borderBottomColor: '#46A302',
  },
  optionEmoji: { fontSize: 24, marginRight: Spacing.md },
  optionTitle: {
    flex: 1, fontFamily: 'Rubik', fontSize: 16, fontWeight: '700', color: Colors.onSurface,
  },
  optionTitleSelected: { color: Colors.primary },
  optionDesc: {
    fontFamily: 'Nunito Sans', fontSize: 14, color: Colors.onSurfaceVariant, fontWeight: '600',
  },
  optionDescSelected: { color: Colors.primary },
  ctaButton: {
    backgroundColor: Colors.primaryContainer, paddingHorizontal: Spacing.xl,
    paddingVertical: 16, borderRadius: Radius.lg, borderBottomWidth: 4,
    borderBottomColor: '#46A302', marginTop: Spacing.xl, width: '100%' as any, maxWidth: 480,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { boxShadow: '0 4px 12px rgba(88,204,2,0.3)' as any } : {}),
  },
  ctaButtonDisabled: {
    backgroundColor: Colors.surfaceContainerHigh, borderBottomColor: Colors.surfaceDim,
    ...(Platform.OS === 'web' ? { boxShadow: 'none' as any } : {}),
  },
  ctaText: {
    fontFamily: 'Rubik', fontSize: 15, fontWeight: '700', letterSpacing: 0.9,
    color: Colors.onPrimary, textTransform: 'uppercase',
  },
});
