import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// ===================================================================================
// ==> FINAL STEP: PASTE YOUR FIREBASE CONFIGURATION HERE <==
// ===================================================================================
// Go to your Firebase project, get your web app's configuration keys,
// and replace the entire block below with your project's keys.

const firebaseConfig = {
    apiKey: "YOUR_API_KEY", // replaced for security
    authDomain: "studiq-project.firebaseapp.com",
    projectId: "studiq-project",
    storageBucket: "studiq-project.firebasestorage.app",
    messagingSenderId: "847040641252",
    appId: "1:847040641252:web:0157929af502b6c3f6d4f1",
    measurementId: "G-WJZ6N63692"
};

const finalFirebaseConfig = typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : firebaseConfig;

let app = null;
let auth = null;
let db = null;

export function initFirebase() {
    if (!app) {
        app = initializeApp(finalFirebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
    }
    return { app, auth, db };
}

export function getFirebaseAuth() {
    return auth;
}

export function getFirebaseDb() {
    return db;
}

export function getAppId() {
    return typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
}
