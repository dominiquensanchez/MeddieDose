# MeddieDose

A phone app for keeping track of your medications your way, logging concerns as they happen, and bringing them to your care team.

Built with [Expo](https://expo.dev) (React Native + TypeScript) and [Supabase](https://supabase.com) for accounts and data. The original clickable design prototype is on the `prototype` branch.

## Run it on your phone

1. Install **Expo Go** on your phone (App Store / Play Store).
2. On your computer, in this folder:

   ```bash
   npm install
   cp .env.example .env   # then fill in your Supabase URL and key
   npx expo start
   ```

3. Scan the QR code: with the Camera app on iPhone, or from inside Expo Go on Android. Your phone and computer need to be on the same Wi-Fi.

Press `w` in the terminal to open it in a web browser instead.

## Checks

```bash
npx tsc --noEmit   # typecheck
npm run lint       # lint
```

## Where things are

- `src/app/`: screens. Every file is a route (Expo Router).
  - `(auth)/`: Welcome, Create account, Sign in. Only for signed-out people.
  - `(app)/`: everything that needs an account. `(tabs)/` holds the five tabs.
- `src/components/`: shared building blocks (Screen, Text, Button, TextField, Card, TabBar, Icon).
- `src/theme/`: colors, fonts, radii and spacing from the design.
- `src/lib/supabase.ts`: the Supabase connection. `src/lib/auth.tsx`: who's signed in.

## Keys and secrets

`.env` holds only the Supabase URL and the publishable key, which are designed to be public. AI provider keys for MeddieAI will live on Supabase's servers (in an Edge Function), never in the app.
