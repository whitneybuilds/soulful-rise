import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fonts } from './theme';

// The glowing light. Breathes slowly at rest, quicker while listening.
export function Orb({ size = 184, fast = false, children }: { size?: number; fast?: boolean; children?: React.ReactNode }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const half = fast ? 650 : 2250;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: half, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [fast, pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  const haloOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.6] });
  const r = size / 2;

  return (
    <View style={{ width: size * 1.6, height: size * 1.6, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size * 1.5,
          height: size * 1.5,
          borderRadius: size,
          backgroundColor: colors.goldSoft,
          opacity: haloOpacity,
          transform: [{ scale }],
        }}
      />
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: r,
          backgroundColor: colors.gold,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale }],
          shadowColor: colors.gold,
          shadowOpacity: 0.7,
          shadowRadius: 30,
          shadowOffset: { width: 0, height: 0 },
        }}
      >
        <View style={{ position: 'absolute', width: size * 0.82, height: size * 0.82, borderRadius: r, backgroundColor: colors.goldSoft, top: size * 0.06 }} />
        <View style={{ position: 'absolute', width: size * 0.5, height: size * 0.5, borderRadius: r, backgroundColor: colors.glowCore, opacity: 0.9, top: size * 0.14 }} />
        {children}
      </Animated.View>
    </View>
  );
}

export function Label({ children, color = colors.goldText }: { children: React.ReactNode; color?: string }) {
  return <Text style={[s.label, { color }]}>{children}</Text>;
}

export function Card({ children, tone = 'white', style }: { children: React.ReactNode; tone?: 'white' | 'sky'; style?: ViewStyle }) {
  return <View style={[s.card, tone === 'sky' ? s.cardSky : null, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  kind = 'dark',
  disabled,
  style,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  kind?: 'dark' | 'outline' | 'gold' | 'soft';
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}) {
  const bg = { dark: colors.ink, outline: 'transparent', gold: colors.gold, soft: colors.goldPale }[kind];
  const fg = kind === 'dark' ? colors.ground : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      style={({ pressed }) => [
        s.button,
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
        kind === 'outline' && { borderWidth: 1, borderColor: colors.lineStrong },
        style,
      ]}
    >
      <Text style={[s.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.chip, pressed && { opacity: 0.75 }]}>
      <Text style={s.chipText}>{title}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  h1: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, color: colors.ink, letterSpacing: -0.5 },
  h2: { fontFamily: fonts.display, fontSize: 24, lineHeight: 31, color: colors.ink, letterSpacing: -0.3 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: colors.ink },
  muted: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.muted },
  small: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.muted },
  label: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 1.1, textTransform: 'uppercase' },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 20, padding: 18, gap: 6 },
  cardSky: { backgroundColor: colors.sky, borderWidth: 0 },
  button: { minHeight: 52, borderRadius: 26, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: fonts.bodySemi, fontSize: 15 },
  chip: { minHeight: 44, paddingHorizontal: 18, borderRadius: 22, borderWidth: 1, borderColor: colors.chipLine, backgroundColor: colors.chip, justifyContent: 'center' },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.ink },
  input: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 20,
    backgroundColor: colors.card,
    padding: 18,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.ink,
    textAlignVertical: 'top',
  },
});
