let isLoginMode = true;
let fallAnimationAdded = false;

export function getIsLoginMode() {
    return isLoginMode;
}

export function sanitizeUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl, window.location.origin);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.href;
        }
    } catch {
        // Invalid URL
    }
    return null;
}

export function setAuthMode(isLogin) {
    isLoginMode = isLogin;
    const loginToggle = document.getElementById('login-toggle');
    const signupToggle = document.getElementById('signup-toggle');
    const usernameGroup = document.getElementById('username-group');
    const authBtnText = document.getElementById('auth-btn-text');

    if (loginToggle && signupToggle && usernameGroup && authBtnText) {
        loginToggle.classList.toggle('active', isLogin);
        signupToggle.classList.toggle('active', !isLogin);
        usernameGroup.style.display = isLogin ? 'none' : 'block';
        document.getElementById('username').required = !isLogin;
        authBtnText.textContent = isLogin ? 'Enter the Kingdom' : 'Create Your Account';
        document.querySelector('.login-logo p').textContent = isLogin
            ? 'Royal Gamified Learning Platform'
            : 'Join the Kingdom';
    }
}

export function setLoading(isLoading) {
    const authBtn = document.getElementById('auth-btn');
    const authBtnText = document.getElementById('auth-btn-text');
    const authBtnLoader = document.querySelector('#auth-btn .loader');

    if (authBtn && authBtnText && authBtnLoader) {
        authBtn.disabled = isLoading;
        authBtnText.style.display = isLoading ? 'none' : 'block';
        authBtnLoader.style.display = isLoading ? 'block' : 'none';
    }
}

export function formatAuthError(errorCode) {
    switch (errorCode) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
            return 'Invalid email or password. Please try again.';
        case 'auth/email-already-in-use':
            return 'This email is already registered. Please login.';
        case 'auth/weak-password':
            return 'Password should be at least 6 characters long.';
        case 'auth/invalid-email':
            return 'Please enter a valid email address.';
        case 'auth/api-key-not-valid':
            return 'Firebase API key is missing or expired. Use Demo Mode or update .env.';
        default:
            return 'Authentication failed. Please try again or use Demo Mode.';
    }
}

export function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        info: 'fa-circle-info',
        success: 'fa-check-circle',
        error: 'fa-triangle-exclamation'
    };

    const icon = document.createElement('i');
    icon.className = `fas ${icons[type] || icons.info}`;

    const text = document.createElement('p');
    text.textContent = String(message);

    toast.appendChild(icon);
    toast.appendChild(text);
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 500);
    }, 4000);
}

export function celebrate() {
    if (!fallAnimationAdded) {
        const style = document.createElement('style');
        style.innerHTML = `@keyframes fall { to { transform: translateY(110vh) rotate(720deg); opacity: 0; } }`;
        document.head.appendChild(style);
        fallAnimationAdded = true;
    }

    const colors = ['#ffd700', '#4169e1', '#c41e3a', '#2e8b57', '#7851a9'];
    for (let i = 0; i < 40; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.left = `${Math.random() * 100}vw`;
        confetti.style.top = `${-20 + Math.random() * -80}px`;
        confetti.style.width = `${Math.random() * 10 + 5}px`;
        confetti.style.height = confetti.style.width;
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = '50%';
        confetti.style.opacity = '0.8';
        confetti.style.zIndex = '9999';
        confetti.style.animation = `fall ${Math.random() * 2 + 3}s ${Math.random() * 2}s linear forwards`;
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 5500);
    }
}

export function createParticles() {
    const background = document.getElementById('background-animation');
    if (!background) return;
    const colors = ['#7851a9', '#4169e1', '#ffd700', '#c41e3a', '#2e8b57'];
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        const size = Math.random() * 20 + 5;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 15}s`;
        background.appendChild(particle);
    }
}
