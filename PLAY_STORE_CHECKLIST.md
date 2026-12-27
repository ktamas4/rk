# Google Play checklist — Forró vizeken

This repo contains the Play-ready web app plus a Capacitor Android wrapper. The items below are **owner-only** steps that cannot be completed from source alone.

## 1. Host the legal pages
Publish these public URLs (GitHub Pages already serves this repo):

- Privacy Policy: `https://ktamas4.github.io/rk/privacy.html`
- Terms of Use: `https://ktamas4.github.io/rk/terms.html`
- Support: `https://ktamas4.github.io/rk/support.html`

Paste the Privacy Policy URL into Play Console → App content → Privacy policy.

## 2. Signing keystore
```bash
keytool -genkey -v -keystore forro-vizeken-release.jks -alias forro -keyalg RSA -keysize 2048 -validity 10000
```
Keep the keystore and passwords offline. Enable Play App Signing.

## 3. Android App Bundle
```bash
npm install
npx cap sync android
cd android
./gradlew bundleRelease
```
Upload `android/app/build/outputs/bundle/release/app-release.aab`.

Set in `android/app/build.gradle` the release signing config that points at the keystore.

## 4. Play Console product
Create a subscription:

- Product ID: `forro_vizeken_pro_monthly`
- 3-day free trial
- Monthly auto-renewing base plan
- Local prices

The in-app paywall reads this ID. Until Billing is wired in the signed Play build, browser preview uses a clearly labeled preview unlock.

Optional native plugin (pick one, then rebuild):

- `@revenuecat/purchases-capacitor`
- `@capgo/native-purchases`

Digital Goods API works in a TWA / Play-installed Chrome context.

## 5. Data safety
Declare:

- No personal data collected
- No data shared
- Data stored only on device
- Purchases processed by Google Play

## 6. Content rating (IARC)
Target **18+ / Mature**. The app has an in-app 18+ consent gate. Roleplay pairs are adult-only (gallery host and visitor, boss and assistant, and similar). Do not add school or minor-coded roles.

## 7. Store listing
- Title: Forró vizeken
- Short description: Couples spinning-wheel game for consenting adults 18+
- Screenshots: phone + 7" and 10" tablet, portrait and landscape
- Category: Entertainment or Lifestyle
- Contact email: wadecountykft@gmail.com

## 8. Closed testing (new personal Play accounts)
New personal developer accounts must run a closed test with **at least 12 testers for 14 days** before production access.

## 9. Tablet / large screens
The web UI is laid out for phone, tablet portrait (`768×1024`) and tablet landscape (`1024×768`). Manifest orientation is `any`. Keep Play Console device catalog including tablets.

## 10. iOS / PWA
The same web app includes Apple home-screen tags and safe-area padding. This checklist’s Android steps do not publish to the App Store.
