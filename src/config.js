import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// 1) The account that signs up with this email becomes the artist (gets the Upload tab).
export const ARTIST_EMAIL = 'slack60@outlook.com';
// 2) Supabase dashboard > Project Settings > API
const SUPABASE_URL = 'https://jiuosmhokoxyhnxlmzzb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_GgcgrRlpGB6qbXIxVXRikw_Wngap39C';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});
export const CATEGORIES = ['Mixcloud', 'Pre-Save', 'Music', 'Remixes', 'Live Set'];
export const SOCIAL = {
  instagram: 'https://www.instagram.com/tokyonite/',
  youtube: 'https://www.youtube.com/@tokyonitemusic',
  x: 'https://x.com/Tokyonite_',
  soundcloud: 'https://soundcloud.com/tokyonite1',
  spotify: 'https://open.spotify.com/artist/5WttUzDUxd2UC83jyglcBb?si=jsTgK5mJTUmGtoOnCxKfNg&nd=1&dlsi=6211b49bd9c04f86',
  apple: 'https://music.apple.com/ke/artist/tokyonite/1553373727',
};
export const REVENUECAT = { ios: '', android: '', entitlement: 'premium' };
export const LEGAL = { privacy: 'https://fidel3000.github.io/tokyonite-music/privacy-policy.html', terms: '' };