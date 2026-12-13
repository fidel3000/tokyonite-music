# Tokyonite Music: iOS + Android app (Expo)

Liquid-glass music app for your own releases: fans listen free, sign in to like songs; you sign in with your artist email to upload.

## Run it in VS Code (about 15 minutes)
1. Install Node.js LTS (nodejs.org) and VS Code. Open this folder in VS Code (File > Open Folder).
2. VS Code > Terminal > New Terminal, then: `npm install`
3. Backend (free): create a project at supabase.com.
   - Authentication > Providers > Email: keep **Confirm email ON** (stops others registering with your artist email).
   - SQL Editor: paste `supabase.sql` and confirm the artist email matches `ARTIST_EMAIL` in `src/config.js`, then click Run.
   - Project Settings > API: copy the Project URL and anon key into `src/config.js`, and set `ARTIST_EMAIL` to the same email.
4. `npx expo start`, then scan the QR code with the **Expo Go** app (iPhone camera / Android Expo Go app).
   Press `i` (needs a Mac with Xcode) or `a` (needs Android Studio emulator) to use a simulator.
5. In the app: Create account with your artist email, confirm the email, sign in. The **Upload** tab appears for you only.

Note: background playback and lock-screen controls only work in a real build (see PUBLISHING.md, "development build"), not Expo Go.

## Project map
- `App.js` home, search, library, account, mini and full-screen player
- `src/Auth.js` login menu (sign in, create account, forgot password, continue as guest)
- `src/Upload.js` artist uploads and delete releases
- `src/ui.js` liquid-glass components (blur, highlights, gradient background)
- `src/config.js` your Supabase keys and artist email
- `supabase.sql` database, storage rules, account deletion
- `app.json`, `eas.json` app name, ids, build profiles
