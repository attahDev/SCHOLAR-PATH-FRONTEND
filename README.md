# ScholarPath — frontend

React + Vite app for the ScholarPath education decision engine. Talks to
[SCHOLAR-PATH-BACKEND](https://github.com/attahDev/SCHOLAR-PATH-BACKEND) over its HTTP API.

## Run

```bash
cp .env.example .env      # set VITE_API_URL to the backend URL
npm install
npm run dev               # http://localhost:5173
npm run build             # static output in dist/ (Vercel: vercel.json handles SPA routing)
```

The backend must list this site's origin in `ALLOWED_ORIGINS` (e.g. `http://localhost:5173`).
The privacy and terms pages read `VITE_COMPANY_NAME` and `VITE_CONTACT_EMAIL`; set both before inviting anyone. The app asks the API which features are switched on (`GET /features`) and hides the AI box, document upload, WhatsApp and Premium prompts when they are not. Deployment steps are in the backend repo, `docs/deploy.md`.
To run the whole thing without Postgres, start the backend with `npm run dev` and set `VITE_API_URL=http://localhost:3000`.

## Screens

Sign in / register · 5-step onboarding · For you (matches with why/fit/cost) · Search ·
Opportunity detail (eligibility, why this matches, why not, requirement check, readiness,
alternative pathways, report a problem) · Saved · Compare · Applications tracker + readiness checklist ·
GPA calculator with indicative conversion · Profile · Alerts + notification preferences ·
Subscription / upgrade (Paystack checkout) · Forgot and reset password · Document upload on Profile ·
Ask-about-this-opportunity advisor · Describe-what-you-want box in onboarding · Saved searches with alerts ·
Admin (staging, publish, activate/archive, user reports, metrics, field-level verification)

## Principles the UI enforces

- Eligibility and the five fit dimensions are shown separately; there is no single "match score",
  and fit is never described as admission probability.
- Conversions are labelled indicative unless an official/institution rule was used.
- "Not provided" is shown instead of blanks; the compare view never ranks options.
- Sponsored opportunities carry a visible label and the UI states sponsorship does not affect results.

## Not built yet

Google sign-in and WhatsApp delivery. Document upload and the advisor need the backend's storage and Gemini
settings before they do anything; without them the UI shows a plain "isn't set up yet" message.

The main flows have been driven in a real browser against the backend's dev server: sign up, onboarding,
matches, opportunity detail, save and track, search and saved searches, compare, GPA calculator, profile,
alerts, billing, password reset, admin metrics and verification.

`prototype/` holds the original single-file prototype and its fixture test (`npm run test:prototype`).
