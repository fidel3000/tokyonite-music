# Publishing checklist

## Accounts (cost)
- Apple Developer Program: $99/year (developer.apple.com/programs). Needed for the App Store.
- Google Play Console: $25 one time (play.google.com/console). New personal accounts must run a closed test with 12 testers for 14 days before production; start recruiting early.
- Expo account (free): expo.dev

## Before building
1. Change the app id in `app.json` if you want your own: `ios.bundleIdentifier` and `android.package` (currently `com.tokyonite.music`). Pick once; it cannot change after publishing.
2. Fill `src/config.js` with your real Supabase URL, anon key and artist email.
3. The privacy policy HTML is in `docs/privacy-policy.html`. The GitHub Actions workflow publishes `docs/` to GitHub Pages on pushes to `main`. After the first successful "Publish privacy policy" workflow run, use `https://fidel3000.github.io/tokyonite-music/privacy-policy.html` in the store listings.

## Build
```
npm install -g eas-cli
eas login
eas init                      # links the project to your Expo account
eas build -p android --profile production   # makes the .aab for Google Play
eas build -p ios --profile production       # asks for your Apple login; EAS handles certificates
```
No Mac needed: EAS builds iOS in the cloud. To test background audio first: `eas build --profile development -p ios` (or android) and install it on your phone.

## Submit
```
eas submit -p android   # needs a Google service-account key (EAS walks you through it)
eas submit -p ios       # uploads to App Store Connect
```
Then in each store console: add the description, screenshots, icon (already in assets/), privacy policy URL, age rating, and answer the data questions.

## GitHub Pages
- The `Publish privacy policy` workflow publishes `docs/` using GitHub Pages.
- In repository Settings > Pages, select GitHub Actions as the source. The workflow already exists at `.github/workflows/publish-privacy-policy.yml`, so you can skip the suggested template picker.
- Check the workflow run under Actions. Do not submit the Pages URL to a store until the run succeeds and the URL loads publicly.
- If the site is still disabled, select GitHub Actions as the build and deployment source in repository Settings > Pages, then rerun the workflow.

## Store-review items already handled in this app
- In-app account deletion (Delete account in the Account tab, backed by `delete_my_account()` in supabase.sql).
- Email login only (no Google/Facebook login), so Apple's "Sign in with Apple" requirement does not apply. If you add social logins later, you must add Sign in with Apple.
- Guests can browse and play without an account.
- Only upload music you own or have licensed. Stores remove unlicensed tracks.
