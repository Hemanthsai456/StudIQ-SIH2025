const INFO_PAGES = {
    about: {
        title: 'About StudIQ',
        body: 'StudIQ is a royal-themed gamified learning platform built for Smart India Hackathon 2025 to make STEM and core subjects engaging for students in Grades 1–12.'
    },
    contact: {
        title: 'Contact',
        body: 'For feedback or collaboration, reach out via the GitHub repository issues page.'
    },
    terms: {
        title: 'Terms of Service',
        body: 'All Rights Reserved — Copyright (c) 2026 Charagundla Hemanth Sai. This project and its source code may not be used, copied, or distributed for personal or commercial purposes without prior written permission.'
    },
    privacy: {
        title: 'Privacy Policy',
        body: 'StudIQ does not track users, serve ads, or sell data. In Demo Mode, session data is stored only in temporary browser sessionStorage and cleared when you log out or close the tab.'
    },
    cookies: {
        title: 'Cookie Policy',
        body: 'StudIQ uses no third-party advertising or analytics cookies. Firebase Authentication (when configured) only uses essential session storage.'
    }
};

export function updateNavForAuth(role = null) {
    const navLinks = document.getElementById('nav-links');
    const logoutBtn = document.getElementById('logout-btn');
    const toggleBtn = document.getElementById('nav-toggle-btn');
    if (!navLinks) return;

    const studentLinks = navLinks.querySelectorAll('[data-nav-role="student"]');
    const teacherLinks = navLinks.querySelectorAll('[data-nav-role="teacher"]');

    if (!role) {
        studentLinks.forEach(el => { el.style.display = 'none'; });
        teacherLinks.forEach(el => { el.style.display = 'none'; });
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (toggleBtn) toggleBtn.style.display = 'none';
        navLinks.classList.remove('open');
        return;
    }

    if (toggleBtn) toggleBtn.style.display = '';
    if (logoutBtn) logoutBtn.style.display = 'block';

    studentLinks.forEach(el => {
        el.style.display = role === 'student' ? 'inline-block' : 'none';
    });
    teacherLinks.forEach(el => {
        el.style.display = role === 'teacher' ? 'inline-block' : 'none';
    });
}

function navigateToHash(hash) {
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;

    // Only scroll if target is visible
    const style = window.getComputedStyle(target);
    if (style.display === 'none') return;

    target.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const navLinks = document.getElementById('nav-links');
    if (navLinks) {
        navLinks.querySelectorAll('a[data-nav-role]').forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === hash);
        });
        navLinks.classList.remove('open');
    }
}

export function setupNavigationListeners() {
    const navLinks = document.getElementById('nav-links');
    const toggleBtn = document.getElementById('nav-toggle-btn');

    if (toggleBtn && navLinks) {
        toggleBtn.addEventListener('click', () => {
            navLinks.classList.toggle('open');
        });
    }

    if (navLinks) {
        navLinks.querySelectorAll('a[data-nav-role]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const hash = link.getAttribute('href');
                if (history.pushState) {
                    history.pushState(null, '', hash);
                } else {
                    window.location.hash = hash;
                }
                navigateToHash(hash);
            });
        });
    }

    window.addEventListener('hashchange', () => {
        navigateToHash(window.location.hash);
    });

    // Footer info modal links
    const infoModal = document.getElementById('info-modal');
    const infoTitle = document.getElementById('info-modal-title');
    const infoBody = document.getElementById('info-modal-body');

    document.querySelectorAll('[data-info-modal]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const key = link.dataset.infoModal;
            const info = INFO_PAGES[key];
            if (info && infoModal && infoTitle && infoBody) {
                infoTitle.textContent = info.title;
                infoBody.textContent = info.body;
                infoModal.style.display = 'block';
            }
        });
    });
}
