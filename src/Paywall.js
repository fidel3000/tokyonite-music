import React, { useEffect } from 'react';
import { View, Pressable, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as cfg from './config';
import { Bg, Glass, Btn, Text, C } from './ui';

const PERKS = ['Stream every Tokyonite release, mix and remix', 'New music the moment it drops', 'Like songs and build your own library', 'Support an independent artist'];
const LEGAL = cfg.LEGAL || {};

export default function Paywall({ me, prem, onClose, onSignIn }) {
  useEffect(() => { if (prem.active) onClose(); }, [prem.active]);
  const price = prem.pkg ? prem.pkg.product.priceString + ' per year' : 'Loading price…';
  return (
    <View style={{ flex: 1, backgroundColor: C.base }}>
      <Bg />
      <SafeAreaView style={{ flex: 1 }}>
        <Pressable onPress={onClose} hitSlop={12} style={{ alignSelf: 'flex-end', padding: 16 }}><Ionicons name="close" size={28} color="#fff" /></Pressable>
        <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 0 }}>
          <View style={{ alignItems: 'center', marginBottom: 22 }}>
            <LinearGradient colors={[C.pk, C.vi]} style={{ width: 84, height: 84, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.ink, fontSize: 40 }}>♪</Text></LinearGradient>
            <Text style={{ color: '#fff', fontSize: 30, fontWeight: '800', marginTop: 16, textAlign: 'center' }}>Unlock Tokyonite Music</Text>
            <Text style={{ color: C.mu, marginTop: 6, textAlign: 'center' }}>One yearly membership. Cancel anytime.</Text>
          </View>
          <Glass r={28} style={{ padding: 20 }}>
            {PERKS.map(p => <View key={p} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 14 }}><Ionicons name="checkmark-circle" size={22} color={C.pk} /><Text style={{ color: '#fff', flex: 1, fontSize: 16 }}>{p}</Text></View>)}
            <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 8, marginBottom: 16 }}>{price}</Text>
            {me ? <Btn t={prem.busy ? 'Please wait…' : 'Subscribe'} onPress={prem.buy} off={prem.busy || !prem.pkg} /> : <Btn t="Sign in to subscribe" onPress={onSignIn} />}
            {!!prem.err && <Text style={{ color: '#ff6b6b', marginTop: 12, textAlign: 'center' }}>{prem.err}</Text>}
          </Glass>
          <Pressable onPress={prem.restore} disabled={prem.busy} style={{ alignItems: 'center', padding: 18 }}><Text style={{ color: '#fff', fontWeight: '600' }}>Restore purchases</Text></Pressable>
          <Text style={{ color: C.mu, fontSize: 12, textAlign: 'center', lineHeight: 18 }}>Payment is charged to your App Store or Google Play account. The subscription renews automatically every year unless you cancel at least 24 hours before the end of the current period. Manage or cancel it anytime in your account settings.</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 14 }}>
            {!!LEGAL.terms && <Pressable onPress={() => Linking.openURL(LEGAL.terms)}><Text style={{ color: C.pk }}>Terms of Use</Text></Pressable>}
            {!!LEGAL.privacy && <Pressable onPress={() => Linking.openURL(LEGAL.privacy)}><Text style={{ color: C.pk }}>Privacy Policy</Text></Pressable>}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
