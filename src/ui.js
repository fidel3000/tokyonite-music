import React from 'react';
import { View, Text as RNText, Image, Pressable, TextInput, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

// Palette: near-black base (Muvn), violet accent (Muvn), warm chips + pastel banner (Serene)
export const C = {
  mu: 'rgba(205,240,215,.62)', pk: '#7cf58a', vi: '#1fa84f', heart: '#7cf58a', ink: '#04210d',
  card: '#0e2415', div: 'rgba(124,245,138,.16)', line: 'rgba(150,255,170,.24)',
  warm: ['#a5ffa5', '#5fd06f'], base: '#031008',
};
const FAM = { 400: 'PlusJakartaSans_400Regular', 500: 'PlusJakartaSans_500Medium', 600: 'PlusJakartaSans_600SemiBold', 700: 'PlusJakartaSans_700Bold', 800: 'PlusJakartaSans_800ExtraBold' };
// Text that uses the app font and maps fontWeight to the right font file
export const Text = ({ style, ...p }) => {
  const f = StyleSheet.flatten(style) || {};
  const w = String(f.fontWeight === 'bold' ? 700 : f.fontWeight === 'normal' || !f.fontWeight ? 400 : f.fontWeight);
  const n = Math.min(800, Math.max(400, Math.round(parseInt(w, 10) / 100) * 100)) || 400;
  return <RNText {...p} style={[f, { fontFamily: FAM[n], fontWeight: undefined }]} />;
};
export const fill = StyleSheet.absoluteFill;
export const fmt = s => (s > 0 && isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00');
export const ago = a => { const d = Math.floor((Date.now() - new Date(a)) / 864e5); return d <= 0 ? 'TODAY' : d === 1 ? 'YESTERDAY' : d + ' DAYS AGO'; };

// Liquid-glass surface. Android shows a frosted tint instead of a live blur.
export const Glass = ({ children, style, r = 24, intensity = 60 }) => (
  <View style={[{ borderRadius: r, overflow: 'hidden', borderWidth: 1, borderColor: C.line }, style]}>
    <BlurView intensity={intensity} tint="systemChromeMaterialDark" style={fill} />
    {Platform.OS === 'android' && <View style={[fill, { backgroundColor: 'rgba(8,32,18,.74)' }]} />}
    <LinearGradient colors={['rgba(170,255,190,.16)', 'rgba(170,255,190,.03)', 'rgba(170,255,190,.08)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={fill} pointerEvents="none" />
    {children}
  </View>
);

export const Bg = () => (
  <View style={fill} pointerEvents="none">
    <LinearGradient colors={['#0b2a15', '#031008', '#020804']} style={fill} />
    <View style={{ position: 'absolute', top: -180, alignSelf: 'center', width: 420, height: 420, borderRadius: 210, backgroundColor: '#2bd65c', opacity: 0.34 }} />
    <View style={{ position: 'absolute', bottom: -150, left: -100, width: 340, height: 340, borderRadius: 170, backgroundColor: '#1fa84f', opacity: 0.28 }} />
    <BlurView intensity={100} tint="dark" style={fill} />
  </View>
);

export const Cover = ({ t, s = 52, r = 10 }) => t?.cover_url
  ? <Image source={{ uri: t.cover_url }} style={{ width: s, height: s, borderRadius: r }} />
  : <LinearGradient colors={[C.pk, C.vi]} style={{ width: s, height: s, borderRadius: r, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.ink, fontSize: s / 2.4 }}>♪</Text></LinearGradient>;

// Tall artwork card with a dark fade at the bottom for text
export const CoverBox = ({ t, w, h, r = 28, children }) => (
  <View style={{ width: w, height: h, borderRadius: r, overflow: 'hidden', borderWidth: 1, borderColor: C.line }}>
    {t?.cover_url ? <Image source={{ uri: t.cover_url }} style={fill} /> : <LinearGradient colors={[C.pk, C.vi]} style={fill} />}
    <LinearGradient colors={['transparent', 'rgba(0,0,0,.78)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '62%' }} />
    {children}
  </View>
);

export const Chip = ({ t, on, onPress }) => (
  <Pressable onPress={onPress} style={{ marginRight: 10 }}>
    {on
      ? <LinearGradient colors={C.warm} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 999, paddingVertical: 11, paddingHorizontal: 20 }}><Text style={{ color: C.ink, fontWeight: '800' }}>{t}</Text></LinearGradient>
      : <Glass r={999} intensity={40} style={{ paddingVertical: 11, paddingHorizontal: 20 }}><Text style={{ color: '#fff', fontWeight: '600' }}>{t}</Text></Glass>}
  </Pressable>
);

// Violet glowing pill button
export const Btn = ({ t, onPress, off, style }) => (
  <Pressable onPress={onPress} disabled={off} style={[{ opacity: off ? 0.5 : 1, shadowColor: C.pk, shadowOpacity: 0.55, shadowRadius: 18, shadowOffset: { width: 0, height: 4 }, elevation: 8 }, style]}>
    <LinearGradient colors={['#9dff9d', '#5fd06f']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 999, paddingVertical: 15, paddingHorizontal: 26, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,.4)' }}>
      <Text style={{ color: C.ink, fontWeight: '800', fontSize: 16 }}>{t}</Text>
    </LinearGradient>
  </Pressable>
);

export const Field = ({ style, right, ...p }) => (
  <Glass r={18} intensity={40} style={{ marginBottom: 12, flexDirection: 'row', alignItems: 'center' }}>
    <TextInput placeholderTextColor={C.mu} {...p} style={[{ flex: 1, color: '#fff', fontSize: 16, paddingVertical: 15, paddingHorizontal: 16, fontFamily: 'PlusJakartaSans_500Medium' }, style]} />
    {right}
  </Glass>
);

// Neon handwritten wordmark: bright core with a soft green glow behind it
export const Neon = ({ children, size = 40, style }) => {
  const base = { fontFamily: 'Yellowtail_400Regular', fontSize: size, lineHeight: size * 1.35, textAlign: 'center', includeFontPadding: false };
  return (
    <View style={[{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: size * 0.2 }, style]}>
      <RNText style={[base, { position: 'absolute', color: '#9dff2e', textShadowColor: 'rgba(130,255,30,.95)', textShadowRadius: size * 0.55, textShadowOffset: { width: 0, height: 0 } }]}>{children}</RNText>
      <RNText style={[base, { position: 'absolute', color: '#b6ff4a', textShadowColor: 'rgba(160,255,60,.9)', textShadowRadius: size * 0.2, textShadowOffset: { width: 0, height: 0 } }]}>{children}</RNText>
      <RNText style={[base, { color: '#f0ffb8', textShadowColor: 'rgba(190,255,90,.85)', textShadowRadius: size * 0.08, textShadowOffset: { width: 0, height: 0 } }]}>{children}</RNText>
    </View>
  );
};
