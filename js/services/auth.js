import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    signInWithCustomToken
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirebaseAuth } from '../config/firebase.js';
import { setupUserDocument, fetchUserData } from './firestore.js';
import {
    showToast,
    celebrate,
    setLoading,
    setAuthMode,
    formatAuthError,
    getIsLoginMode
} from '../ui/helpers.js';

export function setupAuthListener() {
    const auth = getFirebaseAuth();
    const loginSection = document.getElementById('login-section');
    const mainContent = document.getElementById('main-content');
    const logoutBtn = document.getElementById('logout-btn');

    onAuthStateChanged(auth, user => {
        const studentDashboard = document.getElementById('dashboard');
        const teacherDashboard = document.getElementById('teacher-dashboard');

        if (user) {
            fetchUserData(user);
            loginSection.style.display = 'none';
            mainContent.style.display = 'block';
            logoutBtn.style.display = 'block';
        } else {
            loginSection.style.display = 'flex';
            mainContent.style.display = 'none';
            logoutBtn.style.display = 'none';
            if (studentDashboard) studentDashboard.style.display = 'none';
            if (teacherDashboard) teacherDashboard.style.display = 'none';
        }
    });
}

export async function initialAuth() {
    const auth = getFirebaseAuth();
    try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
        }
    } catch (error) {
        console.error("Error signing in with custom token:", error);
        showToast("Session authentication failed.", "error");
    }
}

export async function handleLogout() {
    const auth = getFirebaseAuth();
    try {
        await signOut(auth);
        showToast("You have been logged out.", "info");
    } catch (error) {
        console.error("Logout Error:", error);
        showToast("Failed to log out.", "error");
    }
}

export function setupAuthFormListeners() {
    const auth = getFirebaseAuth();
    const authForm = document.getElementById('auth-form');
    const logoutBtn = document.getElementById('logout-btn');
    const loginToggle = document.getElementById('login-toggle');
    const signupToggle = document.getElementById('signup-toggle');

    if (loginToggle) loginToggle.addEventListener('click', () => setAuthMode(true));
    if (signupToggle) signupToggle.addEventListener('click', () => setAuthMode(false));

    document.querySelectorAll('.user-type').forEach(type => {
        type.addEventListener('click', () => {
            document.querySelectorAll('.user-type').forEach(t => t.classList.remove('active'));
            type.classList.add('active');
        });
    });

    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const username = document.getElementById('username').value;
            const role = document.querySelector('.user-type.active').dataset.type;

            setLoading(true);

            try {
                if (getIsLoginMode()) {
                    await signInWithEmailAndPassword(auth, email, password);
                    showToast("Login Successful! Welcome back.", "success");
                    celebrate();
                } else {
                    if (!username) {
                        showToast("Please enter a username.", "error");
                        setLoading(false);
                        return;
                    }
                    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                    await setupUserDocument(userCredential.user, username, role);
                    showToast("Account created successfully! Welcome to the kingdom.", "success");
                    celebrate();
                }
            } catch (error) {
                console.error("Firebase Auth Error:", error);
                showToast(formatAuthError(error.code), "error");
            } finally {
                setLoading(false);
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
}
