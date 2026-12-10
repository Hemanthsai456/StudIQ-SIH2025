import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    signInWithCustomToken
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirebaseAuth, isFirebaseConfigured } from '../config/firebase.js';
import { setupUserDocument, fetchUserData, renderRoleView } from './firestore.js';
import { startDemoSession, getDemoUser, clearDemoSession, isDemoMode } from './demoStore.js';
import { updateNavForAuth } from '../features/navigation.js';
import {
    showToast,
    celebrate,
    setLoading,
    setAuthMode,
    formatAuthError,
    getIsLoginMode
} from '../ui/helpers.js';

function showAuthenticatedShell() {
    const loginSection = document.getElementById('login-section');
    const mainContent = document.getElementById('main-content');
    loginSection.style.display = 'none';
    mainContent.style.display = 'block';
}

function showLoginShell() {
    const loginSection = document.getElementById('login-section');
    const mainContent = document.getElementById('main-content');
    const studentDashboard = document.getElementById('dashboard');
    const teacherDashboard = document.getElementById('teacher-dashboard');

    loginSection.style.display = 'flex';
    mainContent.style.display = 'none';
    if (studentDashboard) studentDashboard.style.display = 'none';
    if (teacherDashboard) teacherDashboard.style.display = 'none';
    updateNavForAuth(null);
}

function enterDemoMode(role, username = '') {
    const demoUser = startDemoSession(role, username);
    showAuthenticatedShell();
    renderRoleView(demoUser);
    showToast(`Entered Demo Mode as ${demoUser.username} (${role}).`, "info");
    celebrate();
}

export function setupAuthListener() {
    const authNotice = document.getElementById('firebase-status-notice');

    if (!isFirebaseConfigured()) {
        if (authNotice) authNotice.style.display = 'block';
        const existingDemo = getDemoUser();
        if (existingDemo) {
            showAuthenticatedShell();
            renderRoleView(existingDemo);
        } else {
            showLoginShell();
        }
        return;
    }

    const auth = getFirebaseAuth();
    onAuthStateChanged(auth, user => {
        if (user) {
            fetchUserData(user);
            showAuthenticatedShell();
        } else if (isDemoMode()) {
            const demoUser = getDemoUser();
            showAuthenticatedShell();
            renderRoleView(demoUser);
        } else {
            showLoginShell();
        }
    });
}

export async function initialAuth() {
    if (!isFirebaseConfigured()) return;
    const auth = getFirebaseAuth();
    try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
            await signInWithCustomToken(auth, __initial_auth_token);
        }
    } catch {
        showToast("Session authentication failed.", "error");
    }
}

export async function handleLogout() {
    if (isDemoMode()) {
        clearDemoSession();
        showLoginShell();
        showToast("Exited Demo Mode.", "info");
        return;
    }

    const auth = getFirebaseAuth();
    try {
        await signOut(auth);
        showToast("You have been logged out.", "info");
    } catch {
        showToast("Failed to log out.", "error");
    }
}

export function setupAuthFormListeners() {
    const authForm = document.getElementById('auth-form');
    const logoutBtn = document.getElementById('logout-btn');
    const loginToggle = document.getElementById('login-toggle');
    const signupToggle = document.getElementById('signup-toggle');
    const demoStudentBtn = document.getElementById('demo-student-btn');
    const demoTeacherBtn = document.getElementById('demo-teacher-btn');

    if (loginToggle) loginToggle.addEventListener('click', () => setAuthMode(true));
    if (signupToggle) signupToggle.addEventListener('click', () => setAuthMode(false));

    if (demoStudentBtn) {
        demoStudentBtn.addEventListener('click', () => enterDemoMode('student'));
    }
    if (demoTeacherBtn) {
        demoTeacherBtn.addEventListener('click', () => enterDemoMode('teacher'));
    }

    document.querySelectorAll('.user-type').forEach(type => {
        type.addEventListener('click', () => {
            document.querySelectorAll('.user-type').forEach(t => t.classList.remove('active'));
            type.classList.add('active');
        });
    });

    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const username = document.getElementById('username').value.trim();
            const role = document.querySelector('.user-type.active').dataset.type;

            if (!isFirebaseConfigured()) {
                const fallbackName = username || email.split('@')[0];
                enterDemoMode(role, fallbackName);
                return;
            }

            const auth = getFirebaseAuth();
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
