/**
 * Avatar — circular user/pet image with optional ring and online badge.
 */
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';

interface AvatarProps {
  uri: string;
  size?: number;
  ring?: boolean;
  ringColor?: string;
  online?: boolean;
}

export function Avatar({ uri, size = 48, ring, ringColor = colors.primary, online }: AvatarProps) {
  return (
    <View>
      <View
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            padding: ring ? 3 : 0,
            backgroundColor: ring ? ringColor : 'transparent',
          },
        ]}
      >
        <Image
          source={{ uri }}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: size / 2,
            backgroundColor: colors.surfaceMuted,
          }}
        />
      </View>
      {online ? (
        <View
          style={[
            styles.onlineDot,
            { width: size * 0.26, height: size * 0.26, borderRadius: size * 0.13 },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: colors.green,
    borderWidth: 2,
    borderColor: colors.white,
  },
});
