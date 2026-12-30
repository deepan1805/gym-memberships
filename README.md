# IronPulse Fitness – Next.js Demo

Migrated from the original static HTML/CSS/JS/Bootstrap site (archived in `legacy/`) to Next.js App Router while preserving the dark theme, red accent, pages, and client-side `localStorage` demo data layer.

## Structure
- `src/app/` — App Router pages matching every legacy HTML page:
  - `/` (`legacy/index.html`)
  - `/about`, `/plans`, `/schedule`, `/services`, `/trainers`, `/gallery`
  - `/trial`, `/contact`, `/register`, `/login`, `/member`, `/admin`
  - `/privacy`, `/terms`
- `src/app/globals.css` — theme styles migrated from `legacy/css/style.css`
- `src/lib/` — shared config, `localStorage`/`sessionStorage` store, and helpers (`config.js`, `store.js`, `helpers.js`)
- `src/components/` — reusable React components (header, footer, store provider, plan cards, reviews carousel, BMI calculator, FAQ accordion, hero artwork, fallback image)
- `legacy/` — original static HTML, CSS, and JS files

## Run
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Production Build
```bash
npm run build
npm start
```

## Demo accounts (local testing only)
- Member: `member` / `Member@123`
- Admin: `admin` / `Admin@123`
- Staff: `staff` / `Staff@123` (no delete, plans, payments or revenue)

## Important limits
This is a demo, not a system to run a real gym on:
- Data lives in one browser (`localStorage`). Visitors and staff do not share it.
- Logins and roles can be bypassed via browser developer tools. Do not enter real member details.
- Payments are simulated, or Razorpay *test* mode without signature verification.
- Emails are queued on screen only; WhatsApp and email reminders are sent by hand.
- Before publishing: replace sample contacts, reviews, achievements, trainers, prices, and policies, and remove the demo accounts and their on-page hints.
