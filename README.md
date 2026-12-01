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

### Sharing with a tester somewhere else

The normal QR code only works on your own Wi-Fi. To let someone elsewhere open the app in Expo Go while your computer is running it:

```bash
npm run tunnel
```

Send them the new QR code or `exp://` link. Anyone with the link can open the app until you stop the server, so share it only with testers and stop it when you're done. Each tester signs up with their own account; their data stays private to them.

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
- `src/lib/supabase.ts`: the Supabase connection. `src/lib/auth.tsx`: who's signed in. `src/lib/meds.ts`: reading and saving medications.
- `supabase/`: database migrations and local Supabase settings.

## Database

The database is defined in `supabase/migrations/`, one SQL file per change. Each file creates tables and their Row Level Security rules, so every person can read and change only their own rows.

When a branch with a new migration is merged into `main`, Supabase's GitHub integration applies it to the project's database. To apply one by hand instead, paste the file into the Supabase dashboard's **SQL Editor** and run it.

Current tables: `medications`, `dose_times` (each person's named times of day), and `medication_schedules` (which med is taken at which time).

## Keys and secrets

`.env` holds only the Supabase URL and the publishable key, which are designed to be public. AI provider keys for MeddieAI will live on Supabase's servers (in an Edge Function), never in the app.
