import React, { useEffect, useMemo, useState } from 'react';
import { View, Image, ScrollView, Pressable, Modal, Alert, RefreshControl, StatusBar, ActivityIndicator, Linking } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { supabase, ARTIST_EMAIL, CATEGORIES, SOCIAL, LEGAL } from './src/config';
import { LinearGradient } from 'expo-linear-gradient';
import { Yellowtail_400Regular } from '@expo-google-fonts/yellowtail';
import { useFonts, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';
import { Bg, Glass, Cover, CoverBox, Chip, Btn, Field, Text, Neon, C, fmt, ago, fill } from './src/ui';
import Auth from './src/Auth';
import Upload from './src/Upload';
import Paywall from './src/Paywall';
import { usePremium } from './src/subscription';

const H = { color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginTop: 14 };
const B = { color: '#fff', fontSize: 16, fontWeight: '600' };
const MU = { color: C.mu, fontSize: 14 };
const LAB = { color: C.mu, fontSize: 11, letterSpacing: 1.5, marginTop: 4 };

const group = list => { const m = {}; [...list].reverse().forEach(t => { const n = t.album || 'Singles'; (m[n] = m[n] || []).push(t); }); return Object.entries(m).reverse(); };
const Sec = ({ t, r }) => <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 24, marginBottom: 12 }}><Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{t}</Text>{!!r && <Text style={MU}>{r}</Text>}</View>;

export default function App() { return <SafeAreaProvider><Main /></SafeAreaProvider>; }

function Main() {
  const [fontsLoaded] = useFonts({ Yellowtail_400Regular, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold });
  const [ready, setReady] = useState(false), [guest, setGuest] = useState(false), [showAuth, setShowAuth] = useState(false);
  const [session, setSession] = useState(null), [tracks, setTracks] = useState([]), [likes, setLikes] = useState(new Set());
  const [sec, setSec] = useState('All'), [showPay, setShowPay] = useState(false), [tab, setTab] = useState('home'), [album, setAlbum] = useState(null), [q, setQ] = useState('');
  const [queue, setQueue] = useState([]), [qi, setQi] = useState(-1), [shuffle, setShuffle] = useState(false), [repeat, setRepeat] = useState(false), [full, setFull] = useState(false);
  const insets = useSafeAreaInsets();
  const player = useAudioPlayer(null), st = useAudioPlayerStatus(player);
  const me = session?.user, cur = queue[qi], artist = !!me?.email && me.email.toLowerCase() === ARTIST_EMAIL.toLowerCase();
  const prem = usePremium(me?.id);
  const canPlay = artist || !prem.enabled || prem.active;

  const loadTracks = async () => { const { data } = await supabase.from('tracks').select('*').order('created_at', { ascending: false }); setTracks(data || []); };
  const loadLikes = async () => { if (!me) return setLikes(new Set()); const { data } = await supabase.from('likes').select('track_id'); setLikes(new Set((data || []).map(x => x.track_id))); };

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
    loadTracks();
    AsyncStorage.getItem('guest').then(v => setGuest(v === '1'));
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: s } = supabase.auth.onAuthStateChange((_, x) => { setSession(x); if (x) setShowAuth(false); });
    return () => s.subscription.unsubscribe();
  }, []);
  useEffect(() => { loadLikes(); }, [me?.id]);

  const start = t => {
    player.replace({ uri: t.audio_url }); player.play();
    player.setActiveForLockScreen?.(true, { title: t.title, artist: 'Tokyonite', albumTitle: t.album || 'Single', artworkUrl: t.cover_url || undefined });
  };
  const go = i => { setQi(i); start(queue[i]); };
  const play = (list, i) => { const t = list[i]; if (!t.audio_url) { if (t.link) Linking.openURL(t.link); return; } if (!canPlay) { setShowPay(true); return; } const q = list.filter(x => x.audio_url); setQueue(q); setQi(q.findIndex(x => x.id === t.id)); start(t); };
  const next = () => {
    if (!queue.length) return;
    if (shuffle && queue.length > 1) { let n; do n = Math.floor(Math.random() * queue.length); while (n === qi); go(n); }
    else if (qi < queue.length - 1) go(qi + 1); else if (repeat) go(0);
  };
  const prev = () => { if (st.currentTime > 3) player.seekTo(0); else if (qi > 0) go(qi - 1); };
  useEffect(() => { if (st.didJustFinish) next(); }, [st.didJustFinish]);
  const toggle = () => (st.playing ? player.pause() : player.play());

  const like = async t => {
    if (!me) return setShowAuth(true);
    const on = likes.has(t.id), n = new Set(likes); on ? n.delete(t.id) : n.add(t.id); setLikes(n);
    on ? await supabase.from('likes').delete().match({ track_id: t.id, user_id: me.id }) : await supabase.from('likes').insert({ track_id: t.id, user_id: me.id });
  };

  const heart = (t, size = 24, idle = C.mu) => <Pressable onPress={() => like(t)} hitSlop={12}><Ionicons name={likes.has(t.id) ? 'heart' : 'heart-outline'} size={size} color={likes.has(t.id) ? C.heart : idle} /></Pressable>;
  const row = (t, list, i) => (
    <Pressable key={t.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }} onPress={() => play(list, i)}>
      <Cover t={t} />
      <View style={{ flex: 1 }}><Text numberOfLines={1} style={[B, cur?.id === t.id && { color: C.pk }]}>{t.title}</Text><Text style={MU}>{t.album || 'Single'}</Text></View>
      {heart(t)}
    </Pressable>);
  const playAll = l => <Btn t="▶  Play all" onPress={() => l.length && play(l, 0)} style={{ alignSelf: 'flex-start', marginVertical: 12 }} />;

  const pick = k => { setTab(k); setAlbum(null); };
  const signOut = () => supabase.auth.signOut();
  const deleteAccount = () => Alert.alert('Delete your account?', 'Your account and saved songs will be permanently removed. This does not cancel a subscription: cancel it in your App Store or Google Play settings.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => { const { error } = await supabase.rpc('delete_my_account'); if (error) Alert.alert('Could not delete', error.message); else signOut(); } }]);

  if (!ready || !fontsLoaded) return <View style={{ flex: 1, backgroundColor: '#031008', alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color="#fff" /></View>;
  if (!me && !guest) return <Auth onGuest={() => { AsyncStorage.setItem('guest', '1'); setGuest(true); }} />;
  if (!me && showAuth) return <Auth onClose={() => setShowAuth(false)} />;
  if (showPay) return <Paywall me={me} prem={prem} onClose={() => setShowPay(false)} onSignIn={() => { setShowPay(false); setShowAuth(true); }} />;

  const card = (t, list, i) => (
    <View key={t.id} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 18, marginBottom: 14, overflow: 'hidden' }}>
      <Cover t={t} s={112} r={18} />
      <View style={{ flex: 1, padding: 16 }}>
        <Text numberOfLines={2} style={{ color: '#fff', fontSize: 19, fontWeight: '500' }}>{t.title}</Text>
        <Text numberOfLines={1} style={{ color: 'rgba(255,255,255,.55)', fontSize: 16, marginTop: 2 }}>{t.album || 'Tokyonite'}</Text>
        <Pressable onPress={() => (cur?.id === t.id && t.audio_url && canPlay ? toggle() : play(list, i))} style={{ alignSelf: 'flex-start', marginTop: 12, borderWidth: 2, borderColor: C.pk, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 22 }}>
          <Text style={{ color: C.pk, fontWeight: '600', fontSize: 16 }}>{!t.audio_url ? 'Open' : !canPlay ? 'Unlock' : cur?.id === t.id && st.playing ? 'Pause' : 'Play'}</Text>
        </Pressable>
      </View>
      {!!t.audio_url && <Pressable onPress={() => like(t)} hitSlop={10} style={{ paddingRight: 16 }}><Ionicons name={likes.has(t.id) ? 'heart' : 'heart-outline'} size={24} color={likes.has(t.id) ? C.heart : C.mu} /></Pressable>}
    </View>);
  const cats = CATEGORIES.filter(c => tracks.some(t => (t.category || 'Music') === c));
  const sel = cats.includes(sec) ? sec : 'All';
  const SOC = [['instagram', 'instagram'], ['youtube', 'youtube'], ['x', 'twitter'], ['soundcloud', 'soundcloud'], ['spotify', 'spotify'], ['apple', 'itunes-note']].filter(([k]) => SOCIAL[k]);

  let body;
  if (tab === 'home') {
    body = (
      <View>
        <View>
          <Image source={require('./assets/hero.jpg')} style={{ width: '100%', height: 470 }} resizeMode="cover" />
          <LinearGradient colors={['rgba(3,16,8,0)', '#031008']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 220 }} />
          <Pressable onPress={() => pick('account')} style={{ position: 'absolute', top: insets.top + 8, right: 16 }}><Glass r={999} intensity={40} style={{ width: 42, height: 42, alignItems: 'center', justifyContent: 'center' }}>{me ? <Text style={{ color: '#fff', fontWeight: '800' }}>{me.email[0].toUpperCase()}</Text> : <Ionicons name="person" size={20} color="#fff" />}</Glass></Pressable>
          <View style={{ position: 'absolute', bottom: -4, width: '100%', alignItems: 'center' }}><Neon size={76}>Tokyonite</Neon></View>
        </View>
        {!!SOC.length && <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 30, paddingVertical: 18 }}>{SOC.map(([k, ic]) => <Pressable key={k} onPress={() => Linking.openURL(SOCIAL[k])} hitSlop={8}><FontAwesome5 name={ic} size={26} color="#fff" /></Pressable>)}</View>}
        {!tracks.length ? <Text style={[MU, { textAlign: 'center', marginTop: 50, paddingHorizontal: 30 }]}>{artist ? 'Your catalog is empty. Open Upload to post your first track.' : 'New music is coming soon.'}</Text> : <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 10 }}>
            {['All', ...cats].map(k => <Pressable key={k} onPress={() => setSec(k)} style={{ paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, marginRight: 4, backgroundColor: sel === k ? C.card : 'transparent' }}><Text style={{ color: '#fff', fontSize: 20, fontWeight: '500' }}>{k}</Text></Pressable>)}
          </ScrollView>
          {(sel === 'All' ? cats : [sel]).map(c => { const l = tracks.filter(t => (t.category || 'Music') === c); return (
            <View key={c} style={{ paddingHorizontal: 16 }}>
              <Text style={{ color: '#fff', fontSize: 30, fontWeight: '500', marginTop: 22, marginBottom: 18 }}>{c}</Text>
              {l.map((t, i) => card(t, l, i))}
              <View style={{ height: 1, backgroundColor: C.div, marginTop: 6 }} />
            </View>); })}
        </>}
      </View>);
  } else if (tab === 'search') {
    const k = q.trim().toLowerCase(), l = k ? tracks.filter(t => (t.title + ' ' + (t.album || '')).toLowerCase().includes(k)) : [];
    body = <View style={{ paddingHorizontal: 16, paddingTop: 12 }}><Field placeholder="Search songs and albums" value={q} onChangeText={setQ} autoFocus clearButtonMode="while-editing" />{k && !l.length ? <Text style={MU}>No results</Text> : l.map((t, i) => row(t, l, i))}</View>;
  } else if (tab === 'library') {
    const l = tracks.filter(t => likes.has(t.id));
    body = <View style={{ paddingHorizontal: 16 }}><Text style={H}>Liked songs</Text>
      {!me ? <><Text style={[MU, { marginVertical: 12 }]}>Sign in to save songs to your library.</Text><Btn t="Sign in" onPress={() => setShowAuth(true)} /></>
        : !l.length ? <Text style={[MU, { marginTop: 10 }]}>Tap the heart on a song to save it here.</Text>
        : <>{playAll(l)}{l.map((t, i) => row(t, l, i))}</>}</View>;
  } else if (tab === 'upload' && artist) body = <Upload tracks={tracks} onDone={loadTracks} />;
  else body = (
    <View style={{ paddingHorizontal: 16 }}>
      <Text style={H}>Account</Text>
      <Glass r={26} style={{ padding: 18, marginTop: 14 }}>
        <Text style={B}>{me ? me.email : 'Listening as guest'}</Text>
        <Text style={[MU, { marginTop: 4 }]}>{artist ? 'Artist account' : me ? 'Fan account' : 'Sign in to like songs and build a library'}</Text>
      </Glass>
      {prem.enabled && !artist && (
        <Glass r={26} style={{ padding: 18, marginTop: 12 }}>
          <Text style={B}>{prem.active ? 'Premium · active' : 'Not subscribed'}</Text>
          <View style={{ marginTop: 12, gap: 10 }}>
            {!prem.active && <Btn t="Subscribe" onPress={() => setShowPay(true)} />}
            <Pressable onPress={prem.restore} style={{ padding: 6 }}><Text style={{ color: C.pk, textAlign: 'center' }}>Restore purchases</Text></Pressable>
          </View>
        </Glass>)}
      <View style={{ marginTop: 18, gap: 12 }}>
        {me ? <><Btn t="Sign out" onPress={signOut} /><Pressable onPress={deleteAccount} style={{ alignItems: 'center', padding: 14 }}><Text style={{ color: '#ff6b6b' }}>Delete account</Text></Pressable></>
          : <Btn t="Sign in or create account" onPress={() => setShowAuth(true)} />}
      </View>
      {!!LEGAL.privacy && <Pressable onPress={() => Linking.openURL(LEGAL.privacy)} style={{ alignItems: 'center', padding: 14 }}><Text style={MU}>Privacy policy</Text></Pressable>}
    </View>);

  const tabs = [['home', 'home'], ['search', 'search'], ['library', 'heart'], ...(artist ? [['upload', 'cloud-upload']] : []), ['account', 'person']];
  return (
    <View style={{ flex: 1, backgroundColor: '#031008' }}>
      <StatusBar barStyle="light-content" />
      <Bg />
      <SafeAreaView style={{ flex: 1 }} edges={tab === 'home' ? [] : ['top']}>
        {tab !== 'home' && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 }}>
          <Neon size={40} style={{ alignSelf: 'flex-start' }}>Tokyonite</Neon>
          <Pressable onPress={() => pick('account')}><Glass r={999} intensity={40} style={{ width: 42, height: 42, alignItems: 'center', justifyContent: 'center' }}>{me ? <Text style={{ color: '#fff', fontWeight: '800' }}>{me.email[0].toUpperCase()}</Text> : <Ionicons name="person" size={20} color="#fff" />}</Glass></Pressable>
        </View>
        )}
        <ScrollView contentContainerStyle={{ paddingBottom: 200 }} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={false} onRefresh={() => { loadTracks(); loadLikes(); }} tintColor="#fff" />}>{body}</ScrollView>
      </SafeAreaView>

      <SafeAreaView edges={['bottom']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14 }} pointerEvents="box-none">
        {cur && (
          <Pressable onPress={() => setFull(true)}>
            <Glass r={26} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, marginBottom: 8 }}>
              <Cover t={cur} s={44} r={14} />
              <View style={{ flex: 1 }}><Text numberOfLines={1} style={B}>{cur.title}</Text><Text style={MU}>Tokyonite</Text></View>
              {heart(cur, 24, '#fff')}
              <Pressable onPress={toggle} hitSlop={10} style={{ marginHorizontal: 10 }}><Ionicons name={st.playing ? 'pause' : 'play'} size={28} color="#fff" /></Pressable>
            </Glass>
          </Pressable>)}
        <Glass r={999} style={{ alignSelf: 'center', flexDirection: 'row', padding: 6, marginBottom: 6 }}>
          {tabs.map(([k, ic]) => <Pressable key={k} onPress={() => pick(k)} style={{ width: 58, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: tab === k ? 'rgba(124,245,138,.18)' : 'transparent' }}><Ionicons name={tab === k ? ic : ic + '-outline'} size={25} color={tab === k ? C.pk : 'rgba(255,255,255,.65)'} /></Pressable>)}
        </Glass>
      </SafeAreaView>

      <Modal visible={full} animationType="slide" onRequestClose={() => setFull(false)}>
        <View style={{ flex: 1, backgroundColor: '#031008' }}>
          {cur?.cover_url ? <Image source={{ uri: cur.cover_url }} blurRadius={60} style={[fill, { opacity: 0.7 }]} /> : <Bg />}
          <SafeAreaView style={{ flex: 1, alignItems: 'center', padding: 24 }}>
            <Pressable onPress={() => setFull(false)} style={{ alignSelf: 'flex-start' }} hitSlop={12}><Ionicons name="chevron-down" size={32} color="#fff" /></Pressable>
            <View style={{ flex: 1, justifyContent: 'center' }}><Cover t={cur} s={300} r={28} /></View>
            <Glass r={32} style={{ width: '100%', padding: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}><Text numberOfLines={1} style={{ color: '#fff', fontSize: 22, fontWeight: '800' }}>{cur?.title}</Text><Text style={MU}>Tokyonite · {cur?.album || 'Single'}</Text></View>
                {cur && heart(cur, 28, '#fff')}
              </View>
              <Slider minimumValue={0} maximumValue={st.duration || 1} value={st.currentTime || 0} onSlidingComplete={v => player.seekTo(v)} minimumTrackTintColor={C.pk} maximumTrackTintColor="rgba(255,255,255,.25)" thumbTintColor={C.pk} style={{ marginTop: 12 }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={MU}>{fmt(st.currentTime)}</Text><Text style={MU}>{fmt(st.duration)}</Text></View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                <Pressable onPress={() => setShuffle(!shuffle)}><Ionicons name="shuffle" size={26} color={shuffle ? C.pk : '#fff'} /></Pressable>
                <Pressable onPress={prev}><Ionicons name="play-skip-back" size={32} color="#fff" /></Pressable>
                <Pressable onPress={toggle}><Glass r={999} style={{ width: 72, height: 72, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={st.playing ? 'pause' : 'play'} size={34} color="#fff" /></Glass></Pressable>
                <Pressable onPress={next}><Ionicons name="play-skip-forward" size={32} color="#fff" /></Pressable>
                <Pressable onPress={() => setRepeat(!repeat)}><Ionicons name="repeat" size={26} color={repeat ? C.pk : '#fff'} /></Pressable>
              </View>
            </Glass>
          </SafeAreaView>
        </View>
      </Modal>
    </View>
  );
}
