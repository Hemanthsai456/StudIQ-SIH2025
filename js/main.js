import { initFirebase } from './config/firebase.js';
import { createParticles, setAuthMode, showToast } from './ui/helpers.js';
import { setupAuthListener, initialAuth, setupAuthFormListeners } from './services/auth.js';
import { awardLearningPoints, recordWatchedClass } from './services/firestore.js';
import { populateSelectors, setupTimetableListeners } from './features/timetable.js';
import { setupQuizListeners } from './features/quiz.js';
import { setupModalListeners } from './features/modals.js';
import { setupNavigationListeners } from './features/navigation.js';
import { setupArcadeListeners } from './features/arcade.js';

function initializeApp() {
    initFirebase();
    createParticles();
    setAuthMode(true);

    setupNavigationListeners();
    setupAuthListener();
    initialAuth();
    populateSelectors();

    setupAuthFormListeners();
    setupTimetableListeners(recordWatchedClass);
    setupQuizListeners();
    setupArcadeListeners();
    setupModalListeners();

    const startLearningBtn = document.getElementById('start-learning');
    if (startLearningBtn) {
        startLearningBtn.addEventListener('click', awardLearningPoints);
    }

    document.querySelectorAll('.interactive-element').forEach(el => {
        el.addEventListener('click', () => {
            const message = el.dataset.message || "A magical event occurred!";
            showToast(message, "info");
        });
    });
}

window.addEventListener('DOMContentLoaded', initializeApp);
