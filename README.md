# MeddieDose

A mobile-first prototype of MeddieDose: track your medications your way, log concerns as they happen, and bring them to your care team.

Built with React 18, TypeScript, Vite and React Router. It runs as a phone-width web app (390–430 px column, centred on larger screens).

## Run it

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds to `dist/`.

## Structure

- `src/styles/tokens.css`: colors, type, radii and spacing from the design (cream `#F7F4EE`, slate blue `#36557A`, ink `#1A2533`; Lora headings over Inter body).
- `src/styles/components.css`: styles for the shared components.
- `src/components/`: `Screen` (scroll area, dock and tab bar), `TabBar`, headers, `Button`/`PillAction`, chip groups, form fields, tags and cards, and the `Icon` set.
- `src/screens/`: one file per screen.
- `src/routes.ts`: every path in one place.
- `src/data.ts`: sample data (Amber's meds, refills, visit and concerns).

## Screens

| Flow | Path |
| --- | --- |
| Welcome | `/` |
| Today | `/today` |
| Daily check-in | `/today/check-in` |
| My routine (MeddieAI suggests → you approve) | `/today/routine` |
| Log a concern → Concern saved | `/concerns/new`, `/concerns/saved` |
| MeddieAI | `/meddie` |
| My List → Appointment mode → After the visit | `/my-list`, `/my-list/appointment`, `/my-list/after-visit` |
| Appointments → Add a visit | `/appointments`, `/appointments/new` |
| MyMeds → Add a med / Add a refill | `/meds`, `/meds/new`, `/meds/refills/new` |
| Sertraline detail → Ask a question | `/meds/sertraline`, `/meds/sertraline/ask` |
| Circles → Starting sertraline → Write a post | `/circles`, `/circles/starting-sertraline`, `/circles/starting-sertraline/post` |

State is local to each screen, as in the prototype; nothing is saved between screens yet.
