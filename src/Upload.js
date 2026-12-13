import React, { useState } from 'react';
import { View, Pressable, Alert, ScrollView } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { supabase, CATEGORIES } from './config';
import { Glass, Btn, Field, Cover, Chip, Text, C } from './ui';

async function up(uri, name, type) {
  const buf = await (await fetch(uri)).arrayBuffer();
  const path = Date.now() + '-' + name.replace(/[^\w.]/g, '_');
  const { error } = await supabase.storage.from('music').upload(path, buf, { contentType: type });
  if (error) throw error;
  return supabase.storage.from('music').getPublicUrl(path).data.publicUrl;
}
const pathOf = url => (url ? decodeURIComponent(url.split('/music/')[1] || '') : '');
const h = { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginTop: 12, marginBottom: 12 };

export default function Upload({ tracks, onDone }) {
  const [t, setT] = useState(''), [a, setA] = useState(''), [cat, setCat] = useState(CATEGORIES[0]), [link, setLink] = useState(''), [f, setF] = useState(null), [i, setI] = useState(null), [busy, setBusy] = useState(false), [m, setM] = useState('');
  const pickA = async () => { const r = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true }); if (!r.canceled) setF(r.assets[0]); };
  const pickI = async () => { const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 }); if (!r.canceled) setI(r.assets[0]); };
  const post = async () => {
    if (!t.trim() || (!f && !link.trim())) return setM('Add a title and either an audio file or a link.');
    setBusy(true); setM('Uploading…');
    try {
      const audio = f ? await up(f.uri, f.name, f.mimeType || 'audio/mpeg') : null;
      const cover = i ? await up(i.uri, 'cover.jpg', 'image/jpeg') : null;
      const { error } = await supabase.from('tracks').insert({ title: t.trim(), album: a.trim() || null, category: cat, link: link.trim() || null, audio_url: audio, cover_url: cover });
      if (error) throw error;
      setT(''); setA(''); setLink(''); setF(null); setI(null); setM('Posted! Your fans can listen now.'); onDone();
    } catch (e) { setM(e.message); }
    setBusy(false);
  };
  const del = t0 => Alert.alert('Delete "' + t0.title + '"?', 'This removes it for all fans.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      await supabase.from('tracks').delete().eq('id', t0.id);
      await supabase.storage.from('music').remove([pathOf(t0.audio_url), pathOf(t0.cover_url)].filter(Boolean));
      onDone();
    } }]);
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <Text style={h}>Post new music</Text>
      <Field placeholder="Track title" value={t} onChangeText={setT} />
      <Field placeholder="Subtitle (album name, optional)" value={a} onChangeText={setA} />
      <Text style={{ color: C.mu, marginBottom: 8 }}>Section</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>{CATEGORIES.map(k => <Chip key={k} t={k} on={cat === k} onPress={() => setCat(k)} />)}</ScrollView>
      <Field placeholder="External link (Mixcloud, YouTube, pre-save…) optional" autoCapitalize="none" keyboardType="url" value={link} onChangeText={setLink} />
      <Pressable onPress={pickA}><Glass r={16} style={{ padding: 16, marginBottom: 12 }}><Text style={{ color: f ? '#fff' : C.mu }}>{f ? f.name : 'Choose audio file (skip if you only have a link)'}</Text></Glass></Pressable>
      <Pressable onPress={pickI}><Glass r={16} style={{ padding: 16, marginBottom: 16 }}><Text style={{ color: i ? '#fff' : C.mu }}>{i ? 'Cover art selected' : 'Choose cover art (optional)'}</Text></Glass></Pressable>
      <Btn t="Post to fans" onPress={post} off={busy} />
      {!!m && <Text style={{ color: C.mu, marginTop: 12 }}>{m}</Text>}
      <Text style={[h, { marginTop: 28 }]}>Your releases</Text>
      {tracks.map(x => (
        <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
          <Cover t={x} />
          <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>{x.title}</Text><Text style={{ color: C.mu }}>{x.album || 'Single'}</Text></View>
          <Pressable onPress={() => del(x)} hitSlop={10}><Text style={{ color: '#ff6b6b' }}>Delete</Text></Pressable>
        </View>))}
    </View>
  );
}
