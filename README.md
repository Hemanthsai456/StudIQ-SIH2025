# StudIQ Frontend

Welcome to the **StudIQ** frontend repository — the user interface of our Smart India Hackathon 2025 project, a royal-themed gamified learning platform for students and teachers.

---

## 🔹 Project Structure

```text
StudIQ-SIH2025/
├── index.html                  # Semantic HTML entry point
├── README.md                   # Project documentation
├── css/
│   ├── base.css                # Theme variables, resets, animated background & floating elements
│   ├── auth.css                # Login & sign-up card styles
│   ├── layout.css              # Header, hero, features, subjects, footer & responsive rules
│   ├── dashboard.css           # Student & teacher dashboards, timetable & tables
│   └── components.css          # Toasts, modals & quiz form controls
└── js/
    ├── main.js                 # Application entry point & event wiring
    ├── config/
    │   └── firebase.js         # Firebase configuration & initialization
    ├── data/
    │   └── mockData.js         # Class schedules, grade syllabi & default quiz questions
    ├── services/
    │   ├── auth.js             # Firebase authentication listeners & form handling
    │   └── firestore.js        # Firestore CRUD for users, roster & quizzes
    ├── features/
    │   ├── quiz.js             # Interactive quiz game & review summary
    │   ├── timetable.js        # Student/teacher timetable rendering & class upload
    │   └── modals.js           # Syllabus, question bank & modal management
    └── ui/
        ├── helpers.js          # Toasts, confetti, particles & auth UI helpers
        └── dashboard.js        # Student dashboard & teacher roster stats
```

> ⚠️ **Note:** Firebase credentials in `js/config/firebase.js` use a placeholder `YOUR_API_KEY`. Replace it with your own Firebase project configuration to enable live authentication and Firestore persistence.

---

## 🔹 Features

- **Role-based dashboards** for Students (XP, levels, Royal Coins, daily missions, badges, timetable, quizzes) and Teachers (student roster, stats, quiz bank, class uploads)
- **Gamified UI** with animated particles, floating royal elements, toast notifications, and confetti celebrations
- **Modular ES6 architecture** with separated stylesheets and JavaScript modules

---

## 🔹 How to Run

Because the project uses native ES modules (`<script type="module">`), serve it over HTTP rather than opening `index.html` directly via `file://`:

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

---

## 🔹 Tech Stack

- **HTML5**
- **CSS3** (modular stylesheets with CSS custom properties)
- **JavaScript (ES6 Modules)**
- **Firebase v11** (Auth & Firestore via CDN)
- **Font Awesome 6**

---

## 🔹 Acknowledgements

A big thanks to my **team and mentors** for their support during the Smart India Hackathon 2025.

---

## 🔹 License

This project is open for viewing and learning purposes.
