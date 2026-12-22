import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, Animated, Easing } from 'react-native';
import { COLORS, SPACING, SHADOWS } from '../theme';

interface PreloaderProps {
  onComplete?: () => void;
}

const LOADING_STATUSES = [
  'Connecting to Surplus Firebase...',
  'Rescuing delicious surplus items...',
  'Analyzing batch freshness coefficients...',
  'Locating verified NGO food shelves...',
  'Almost ready to make an impact!'
];

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [statusIndex, setStatusIndex] = useState(0);
  const spinValue = new Animated.Value(0);
  const pulseValue = new Animated.Value(0.9);

  // Spin rotation animation
  useEffect(() => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true
      })
    ).start();
  }, []);

  // Pulsing scale animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1.15,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true
        }),
        Animated.timing(pulseValue, {
          toValue: 0.9,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true
        })
      ])
    ).start();
  }, []);

  // Status index rotator
  useEffect(() => {
    const statusInterval = setInterval(() => {
      setStatusIndex((prev) => {
        if (prev < LOADING_STATUSES.length - 1) {
          return prev + 1;
        }
        clearInterval(statusInterval);
        if (onComplete) {
          onComplete();
        }
        return prev;
      });
    }, 1400);

    return () => clearInterval(statusInterval);
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <View style={styles.container}>
      {/* Outer Ring Glow */}
      <View style={styles.glowBg} />

      {/* Animated Brand Container */}
      <View style={styles.logoWrapper}>
        <Animated.View style={[styles.spinnerRing, { transform: [{ rotate: spin }] }]} />
        <Animated.View style={[styles.brandPulse, { transform: [{ scale: pulseValue }] }]}>
          <Text style={styles.brandIcon}>🍃</Text>
        </Animated.View>
      </View>

      {/* Branding Texts */}
      <Text style={styles.brandTitle}>Surplus</Text>
      <Text style={styles.brandTagline}>FEED SHELF NETWORK</Text>

      {/* Rolling Loader Logs */}
      <View style={styles.statusBox}>
        <Text style={styles.statusText}>{LOADING_STATUSES[statusIndex]}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  glowBg: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: COLORS.primary,
    opacity: 0.05,
    filter: 'blur(50px)',
  },
  logoWrapper: {
    position: 'relative',
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  spinnerRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: COLORS.primary,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  brandPulse: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFF3E6', // soft orange accent
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  brandIcon: {
    fontSize: 38,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: -0.8,
  },
  brandTagline: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondary,
    letterSpacing: 3,
    marginTop: 4,
  },
  statusBox: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.light,
    minWidth: 260,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  }
});
