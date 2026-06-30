/**
 * SkeletonCard — animated shimmer placeholder used in loading states.
 * Also exports SkeletonBlock for arbitrary placeholder shapes.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';

export function SkeletonBlock({ style }: { style?: ViewStyle }) {
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return <Animated.View style={[styles.block, { opacity }, style]} />;
}

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <SkeletonBlock style={styles.image} />
      <View style={styles.body}>
        <SkeletonBlock style={styles.lineLg} />
        <SkeletonBlock style={styles.lineSm} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.skeleton, borderRadius: radius.md },
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  image: { width: '100%', height: 170, borderRadius: 0 },
  body: { padding: spacing.md, flexDirection: 'row', justifyContent: 'space-between' },
  lineLg: { width: '55%', height: 14, borderRadius: radius.pill },
  lineSm: { width: '25%', height: 14, borderRadius: radius.pill },
});
