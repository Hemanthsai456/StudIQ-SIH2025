# Environment Variables, Security & Privacy Guide

## Environment Variables

All Firebase configuration values are separated from source code and managed via `.env` (gitignored). See `.env.example` for the template.

| Variable | Required | Description |
| :--- | :---: | :--- |
| `FIREBASE_API_KEY` | Yes (for live auth/DB) | Firebase Web API key (expired/removed — must be regenerated) |
| `FIREBASE_AUTH_DOMAIN` | Yes (for live auth/DB) | Firebase Auth domain (`<project-id>.firebaseapp.com`) |
| `FIREBASE_PROJECT_ID` | Yes (for live auth/DB) | Firebase project ID |
| `FIREBASE_STORAGE_BUCKET` | Optional | Firebase Storage bucket (`<project-id>.firebasestorage.app`) |
| `FIREBASE_MESSAGING_SENDER_ID` | Optional | Firebase Cloud Messaging sender ID |
| `FIREBASE_APP_ID` | Yes (for live auth/DB) | Firebase Web App ID |
| `FIREBASE_MEASUREMENT_ID` | Optional | Google Analytics measurement ID (leave blank to disable) |
| `APP_ID` | Optional | Firestore collection namespace (`artifacts/<APP_ID>/...`, defaults to `default-app-id`) |

### Generating Local Browser Config

Because StudIQ uses native ES modules without a bundler, run the helper script after editing `.env`:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-env.ps1
```

This writes `js/config/env.local.js` (which is gitignored) so `window.__ENV__` is populated without exposing `.env` over HTTP.

---

## Security & Privacy Practices

- **No Secret Leakage:** `.env`, `.env.*` (except `.env.example`), and `js/config/env.local.js` are listed in `.gitignore`. No project IDs or API keys are hardcoded in committed files.
- **XSS Prevention:** User-provided strings (usernames, quiz questions, answers, toast messages, timetable titles) are rendered with `textContent` instead of `innerHTML`.
- **Safe External Links:** User-submitted video URLs are validated to allow only `http:` and `https:` protocols, and external links open with `noopener,noreferrer`.
- **Privacy by Default:** `<meta name="referrer" content="no-referrer">` prevents leaking page URLs to third-party sites. Demo Mode stores ephemeral state in `sessionStorage` and clears it on logout or tab close.

---

## Deploying to GitHub Pages Securely

1. **Add GitHub Actions Secrets:** In **Repository Settings → Secrets and variables → Actions**, add `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`, `FIREBASE_MEASUREMENT_ID`, and `APP_ID`.
2. **Enable GitHub Pages via Actions:** In **Settings → Pages → Source**, select **GitHub Actions**. Pushing to `main` triggers [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml), which generates `js/config/env.local.js` at build time and deploys only `index.html`, `css/`, and `js/`.
3. **Restrict Your Firebase Key:** In Google Cloud Console (**APIs & Services → Credentials**), restrict your Browser API Key by HTTP referrer to `https://<username>.github.io/*` and `http://localhost:*`.
4. **Lock Down Firebase Auth & Firestore:** Keep only `localhost` and `<username>.github.io` in Firebase Auth Authorized Domains, and require `request.auth != null` in Firestore Security Rules.
