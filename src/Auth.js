import React, { useState } from 'react';
import { View, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from './config';
import { Bg, Glass, Btn, Field, Text, Neon, C } from './ui';

export default function Auth({ onGuest, onClose }) {
  const [mode, setMode] = useState('in'); // in | up | reset
  const [e, setE] = useState(''), [p, setP] = useState(''), [p2, setP2] = useState('');
  const [show, setShow] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState(null);

  const submit = async () => {
    const email = e.trim();
    setMsg(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg({ err: 'Enter a valid email address.' });
    setBusy(true);
    try {
      if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
        setMsg({ ok: 'If that email has an account, a reset link is on its way.' });
      } else {
        if (p.length < 6) throw new Error('Password must be at least 6 characters.');
        if (mode === 'up') {
          if (p !== p2) throw new Error('Passwords do not match.');
          const { data, error } = await supabase.auth.signUp({ email, password: p });
          if (error) throw error;
          if (!data.session) { setMsg({ ok: 'Account created. Check your email to confirm it, then sign in.' }); setMode('in'); }
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email, password: p });
          if (error) throw error;
        }
      }
    } catch (x) { setMsg({ err: x.message }); }
    setBusy(false);
  };

  const eye = <Pressable onPress={() => setShow(!show)} style={{ padding: 14 }}><Ionicons name={show ? 'eye-off' : 'eye'} size={20} color={C.mu} /></Pressable>;
  return (
    <View style={{ flex: 1, backgroundColor: C.base }}>
      <Bg />
      <SafeAreaView style={{ flex: 1 }}>
        {onClose && <Pressable onPress={onClose} style={{ alignSelf: 'flex-end', padding: 16 }}><Ionicons name="close" size={28} color="#fff" /></Pressable>}
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 22 }} keyboardShouldPersistTaps="handled">
            <View style={{ alignItems: 'center', marginBottom: 26 }}>
              <LinearGradient colors={[C.pk, C.vi]} style={{ width: 84, height: 84, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line }}><Text style={{ color: C.ink, fontSize: 40 }}>♪</Text></LinearGradient>
              <Neon size={70} style={{ marginTop: 10 }}>Tokyonite</Neon><Text style={{ color: C.mu, letterSpacing: 6, fontSize: 12, fontWeight: '600' }}>MUSIC</Text>
              <Text style={{ color: C.mu, marginTop: 4 }}>{mode === 'reset' ? 'Reset your password' : 'Official releases and exclusives'}</Text>
            </View>
            <Glass r={28} style={{ padding: 18 }}>
              {mode !== 'reset' && (
                <View style={{ flexDirection: 'row', backgroundColor: 'rgba(0,0,0,.3)', borderRadius: 999, padding: 4, marginBottom: 16 }}>
                  {[['in', 'Sign in'], ['up', 'Create account']].map(([k, l]) => (
                    <Pressable key={k} onPress={() => { setMode(k); setMsg(null); }} style={{ flex: 1, paddingVertical: 10, borderRadius: 999, alignItems: 'center', backgroundColor: mode === k ? 'rgba(124,245,138,.22)' : 'transparent' }}>
                      <Text style={{ color: '#fff', fontWeight: '700' }}>{l}</Text>
                    </Pressable>))}
                </View>)}
              <Field placeholder="Email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" value={e} onChangeText={setE} />
              {mode !== 'reset' && <Field placeholder="Password" secureTextEntry={!show} autoCapitalize="none" textContentType={mode === 'up' ? 'newPassword' : 'password'} value={p} onChangeText={setP} right={eye} />}
              {mode === 'up' && <Field placeholder="Confirm password" secureTextEntry={!show} autoCapitalize="none" value={p2} onChangeText={setP2} />}
              {msg && <Text style={{ color: msg.err ? '#ff6b6b' : '#7dffb0', marginBottom: 12 }}>{msg.err || msg.ok}</Text>}
              <Btn t={busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : mode === 'up' ? 'Create account' : 'Send reset link'} onPress={submit} off={busy} />
              {mode === 'in' && <Pressable onPress={() => { setMode('reset'); setMsg(null); }} style={{ alignItems: 'center', paddingTop: 16 }}><Text style={{ color: C.mu }}>Forgot password?</Text></Pressable>}
              {mode === 'reset' && <Pressable onPress={() => { setMode('in'); setMsg(null); }} style={{ alignItems: 'center', paddingTop: 16 }}><Text style={{ color: C.mu }}>Back to sign in</Text></Pressable>}
            </Glass>
            {onGuest && <Pressable onPress={onGuest} style={{ alignItems: 'center', padding: 22 }}><Text style={{ color: '#fff', fontWeight: '600' }}>Continue without an account</Text></Pressable>}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
