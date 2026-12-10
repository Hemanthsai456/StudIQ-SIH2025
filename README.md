# StudIQ Frontend

Welcome to the **StudIQ** frontend repository — a royal-themed gamified learning platform for students and teachers (Smart India Hackathon 2025).

---

## 🔹 Project Structure

```text
StudIQ-SIH2025/
├── index.html                        # Semantic HTML entry point
├── .env.example                      # Safe template for environment variables
├── .gitignore                        # Excludes .env, env.local.js, and local artifacts
├── LICENSE                           # MIT License (Charagundla Hemanth Sai)
├── README.md                         # Project documentation
├── docs/
│   └── ENVIRONMENT_AND_SECURITY.md   # Env setup, API keys, and security/privacy guide
├── scripts/
│   └── build-env.ps1                 # Generates gitignored js/config/env.local.js from .env
├── css/
│   ├── base.css                      # Theme variables, resets, animated background & floating elements
│   ├── auth.css                      # Login, sign-up & demo mode controls
│   ├── layout.css                    # Header, responsive nav, hero, features, subjects, footer
│   ├── dashboard.css                 # Student & teacher dashboards, timetable & tables
│   └── components.css                # Toasts, modals & quiz form controls
└── js/
    ├── main.js                       # Application entry point & event wiring
    ├── config/
    │   └── firebase.js               # Reads window.__ENV__ and initializes Firebase when configured
    ├── data/
    │   └── mockData.js               # Class schedules, grade syllabi & default quiz questions
    ├── services/
    │   ├── auth.js                   # Firebase auth + Demo Mode fallback
    │   ├── demoStore.js              # Ephemeral sessionStorage store for Demo Mode
    │   └── firestore.js              # Firestore CRUD + Demo Mode persistence
    ├── features/
    │   ├── navigation.js             # Role-aware navbar, hash routing, smooth scroll & info modals
    │   ├── quiz.js                   # Interactive quiz game & XSS-safe review summary
    │   ├── timetable.js              # Student/teacher timetable rendering & URL-validated uploads
    │   └── modals.js                 # Syllabus, question bank & modal management
    └── ui/
        ├── helpers.js                # Toasts, confetti, particles, URL sanitizer & auth UI helpers
        └── dashboard.js              # Student dashboard & teacher roster stats
```

---

## 🔹 Quick Start

1. **Configure Environment (Optional — Demo Mode works without Firebase):**
   ```powershell
   Copy-Item .env.example .env
   # Edit .env and add your Firebase keys
   powershell -ExecutionPolicy Bypass -File scripts/build-env.ps1
   ```
   See [docs/ENVIRONMENT_AND_SECURITY.md](docs/ENVIRONMENT_AND_SECURITY.md) for the full list of environment variables.

2. **Serve Locally (required for ES modules):**
   ```bash
   python -m http.server 8080
   # or
   npx serve .
   ```
   Open `http://localhost:8080` in your browser. If Firebase keys are not set or expired, click **Demo Student** or **Demo Teacher** to explore all features offline.

---

## 🔹 License

All Rights Reserved — Copyright (c) 2026 **Charagundla Hemanth Sai**.  
No part of this project or its source code may be used for personal or commercial purposes without prior written permission. See [LICENSE](LICENSE).
