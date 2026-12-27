# Forró vizeken

Páros pörgetős játék beleegyező felnőtteknek (18+). Google Play / PWA.

## Web / PWA
Nyisd meg `index.html` kiszolgálón (a service workerhez HTTP kell):

```bash
python3 -m http.server 8080
```

Élő jogi oldalak (GitHub Pages):

- https://ktamas4.github.io/rk/privacy.html
- https://ktamas4.github.io/rk/terms.html
- https://ktamas4.github.io/rk/support.html

## Android (Capacitor)
Lásd `PLAY_STORE_CHECKLIST.md`.

```bash
npm install
npx cap sync android
```

Böngészős előnézetben a fizetés nem élő: a felület ezt jelzi. A Play-es csomagban a Google Play Billing kezeli az előfizetést.
