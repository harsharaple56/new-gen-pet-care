/**
 * SearchFilterScreen
 * Reference: Screens/search-filter.png
 * Species chips, age & price ranges, distance radius, verified-only toggle and
 * an apply action. Presented as a slide-up sheet.
 */
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { AppButton, AppInput, FilterChip, Screen, ScreenHeader } from '@/components';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import type { ScreenProps } from '@/navigation/types';

const SPECIES = ['Dogs', 'Cats', 'Birds', 'Reptiles', 'Fish'];

function TrackBar({ fill }: { fill: number }) {
  return (
    <View style={styles.track}>
      <View style={[styles.trackFill, { width: `${fill * 100}%` }]} />
      <View style={[styles.handle, { left: `${fill * 100}%` }]} />
    </View>
  );
}

export function SearchFilterScreen({ navigation }: ScreenProps<'SearchFilter'>) {
  const [species, setSpecies] = useState<string[]>(['Dogs']);
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');

  const toggle = (s: string) =>
    setSpecies((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const applyFilters = () => {
    navigation.navigate('FilterActiveState', {
      species,
      verifiedOnly,
      priceMin: priceMin ? Number(priceMin) : undefined,
      priceMax: priceMax ? Number(priceMax) : undefined,
    });
  };

  return (
    <Screen>
      <StatusBar style="dark" />
      <ScreenHeader
        title="Filters"
        onBack={() => navigation.goBack()}
        rightLabel="Reset All"
        onRightPress={() => {
          setSpecies([]);
          setVerifiedOnly(false);
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>Species</Text>
        <View style={styles.chipsWrap}>
          {SPECIES.map((s) => (
            <FilterChip key={s} label={s} active={species.includes(s)} onPress={() => toggle(s)} />
          ))}
        </View>

        <Text style={styles.label}>Age Range</Text>
        <View style={styles.row}>
          <AppInput placeholder="Min" keyboardType="number-pad" containerStyle={styles.half} />
          <AppInput placeholder="Max" keyboardType="number-pad" containerStyle={styles.half} />
        </View>

        <Text style={styles.label}>Price Range</Text>
        <View style={styles.row}>
          <AppInput placeholder="$0" prefix="$" keyboardType="number-pad" value={priceMin} onChangeText={setPriceMin} containerStyle={styles.half} />
          <AppInput placeholder="$2000" prefix="$" keyboardType="number-pad" value={priceMax} onChangeText={setPriceMax} containerStyle={styles.half} />
        </View>
        <TrackBar fill={0.65} />

        <View style={styles.distanceRow}>
          <Text style={styles.label}>Distance</Text>
          <View style={styles.radiusChip}>
            <Text style={styles.radiusText}>5 km radius</Text>
          </View>
        </View>
        <TrackBar fill={0.4} />

        <View style={styles.toggleRow}>
          <View>
            <Text style={styles.toggleTitle}>Verified Sellers Only</Text>
            <Text style={styles.toggleSub}>Show listings from verified accounts</Text>
          </View>
          <Switch
            value={verifiedOnly}
            onValueChange={setVerifiedOnly}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </View>
      </ScrollView>

      <AppButton
        label="Apply Filters"
        onPress={applyFilters}
        style={styles.btn}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: spacing.lg, paddingBottom: spacing.lg },
  label: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.textDark, marginBottom: spacing.md },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  half: { width: '48%' },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.border, marginTop: 4, marginBottom: spacing.xxl, justifyContent: 'center' },
  trackFill: { height: 6, borderRadius: 3, backgroundColor: colors.primary },
  handle: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
    borderWidth: 4,
    borderColor: colors.primary,
    marginLeft: -11,
  },
  distanceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  radiusChip: { backgroundColor: colors.primarySoft, paddingHorizontal: spacing.md, height: 30, borderRadius: radius.pill, justifyContent: 'center' },
  radiusText: { fontFamily: fonts.semibold, fontSize: fontSize.xs, color: colors.primary },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  toggleTitle: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.textDark },
  toggleSub: { fontFamily: fonts.medium, fontSize: fontSize.xs, color: colors.textMuted, marginTop: 2 },
  btn: { marginBottom: spacing.md },
});
