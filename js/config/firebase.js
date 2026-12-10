import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const env = (typeof window !== 'undefined' && window.__ENV__) ? window.__ENV__ : {};

const envFirebaseConfig = {
    apiKey: env.FIREBASE_API_KEY || "",
    authDomain: env.FIREBASE_AUTH_DOMAIN || "",
    projectId: env.FIREBASE_PROJECT_ID || "",
    storageBucket: env.FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID || "",
    appId: env.FIREBASE_APP_ID || "",
    measurementId: env.FIREBASE_MEASUREMENT_ID || ""
};

const finalFirebaseConfig = typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : envFirebaseConfig;

let app = null;
let auth = null;
let db = null;

function isPlaceholder(val) {
    if (!val || typeof val !== 'string') return true;
    const trimmed = val.trim();
    return !trimmed || trimmed === "YOUR_API_KEY" || trimmed.startsWith("your_");
}

export function isFirebaseConfigured() {
    return !isPlaceholder(finalFirebaseConfig.apiKey) && !isPlaceholder(finalFirebaseConfig.projectId);
}

export function initFirebase() {
    if (!isFirebaseConfigured()) {
        return { configured: false, app: null, auth: null, db: null };
    }
    if (!app) {
        app = initializeApp(finalFirebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
    }
    return { configured: true, app, auth, db };
}

export function getFirebaseAuth() {
    return auth;
}

export function getFirebaseDb() {
    return db;
}

export function getAppId() {
    if (typeof __app_id !== 'undefined' && __app_id) return __app_id;
    return env.APP_ID || 'default-app-id';
}
