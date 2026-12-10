import { classScheduleData } from '../data/mockData.js';

const RANKS = ["Page", "Squire", "Knight", "Baron", "Duke", "Royal Scholar"];
const CORE_SUBJECTS = ["Mathematics", "Science", "Technology", "Engineering"];

export function applyXpGain(currentLevel = 1, currentXp = 0, xpDelta = 0) {
    let level = Math.max(1, Number(currentLevel) || 1);
    let xp = Math.max(0, (Number(currentXp) || 0) + (Number(xpDelta) || 0));
    let leveledUp = false;

    while (xp >= level * 100) {
        xp -= level * 100;
        level += 1;
        leveledUp = true;
    }

    return { level, xp, leveledUp };
}

function renderDailyMissions(userData) {
    const container = document.getElementById('student-missions-list');
    if (!container) return;

    const classesWatched = userData.classesWatched || 0;
    const challenges = (userData.quizzesAttempted || 0) + (userData.gamesPlayed || 0);
    const goalPercent = Math.min(100, Math.round(((classesWatched + challenges) / 10) * 100));

    const summary = document.getElementById('daily-challenge-summary');
    if (summary) {
        summary.textContent = goalPercent >= 100
            ? 'All daily goals completed!'
            : 'Watch lessons & play challenges to reach 100%';
    }

    const missions = [
        { icon: 'fa-book', title: 'Lessons', value: `${Math.min(classesWatched, 5)}/5 Completed` },
        { icon: 'fa-check-circle', title: 'Challenges', value: `${Math.min(challenges, 5)}/5 Completed` },
        { icon: 'fa-star', title: 'Goals', value: `${goalPercent}% Achieved` }
    ];

    container.innerHTML = '';
    missions.forEach(m => {
        const item = document.createElement('div');
        item.className = 'mission-item';

        const icon = document.createElement('i');
        icon.className = `fas ${m.icon}`;

        const h5 = document.createElement('h5');
        h5.textContent = m.title;

        const p = document.createElement('p');
        p.textContent = m.value;

        item.appendChild(icon);
        item.appendChild(h5);
        item.appendChild(p);
        container.appendChild(item);
    });
}

function renderBadges(userData) {
    const container = document.getElementById('student-badges-grid');
    if (!container) return;

    const classesWatched = userData.classesWatched || 0;
    const quizzesAttempted = userData.quizzesAttempted || 0;
    const level = userData.level || 1;
    const coins = userData.coins || 0;

    const badges = [
        { name: 'First Steps', earned: classesWatched >= 1, hint: 'Watch 1 class' },
        { name: 'Quiz Explorer', earned: quizzesAttempted >= 1, hint: 'Play 1 quiz' },
        { name: 'Royal Scholar', earned: level >= 3, hint: 'Reach Level 3' },
        { name: 'Coin Collector', earned: coins >= 200, hint: 'Earn 200 coins' }
    ];

    container.innerHTML = '';
    badges.forEach(b => {
        const item = document.createElement('div');
        item.className = `badge-item${b.earned ? '' : ' not-earned'}`;

        const icon = document.createElement('i');
        icon.className = 'fas fa-award';

        const h5 = document.createElement('h5');
        h5.textContent = b.name;

        const p = document.createElement('p');
        p.textContent = b.earned ? 'Earned' : b.hint;

        item.appendChild(icon);
        item.appendChild(h5);
        item.appendChild(p);
        container.appendChild(item);
    });
}

function renderSubjectProgress(userData) {
    const container = document.getElementById('student-progress-list');
    if (!container) return;

    const watchedIds = new Set((userData.watchedClassIds || []).map(String));
    container.innerHTML = '';

    CORE_SUBJECTS.forEach(subject => {
        const subjectClasses = classScheduleData.filter(c => c.subject === subject);
        const watchedCount = subjectClasses.filter(c => watchedIds.has(String(c.id))).length;
        const basePercent = subjectClasses.length > 0
            ? Math.round((watchedCount / subjectClasses.length) * 100)
            : 0;
        const bonusPercent = Number(userData.subjectProgress?.[subject]) || 0;
        const percent = Math.min(100, Math.max(basePercent, bonusPercent));

        const item = document.createElement('div');
        item.className = 'progress-item';

        const header = document.createElement('div');
        header.className = 'progress-item-header';

        const nameSpan = document.createElement('span');
        nameSpan.textContent = subject;

        const pctSpan = document.createElement('span');
        pctSpan.textContent = `${percent}%`;

        header.appendChild(nameSpan);
        header.appendChild(pctSpan);

        const barContainer = document.createElement('div');
        barContainer.className = 'progress-bar-container';

        const barFill = document.createElement('div');
        barFill.className = 'progress-bar-fill';
        barFill.style.width = `${percent}%`;

        barContainer.appendChild(barFill);
        item.appendChild(header);
        item.appendChild(barContainer);
        container.appendChild(item);
    });
}

export function updateDashboard(userData) {
    const level = Math.max(1, userData.level || 1);
    const xp = Math.max(0, userData.xp || 0);
    const coins = Math.max(0, userData.coins || 0);
    const xpForNextLevel = level * 100;
    const xpPercentage = Math.min(100, Math.max(0, (xp / xpForNextLevel) * 100));
    const rank = RANKS[Math.min(level - 1, RANKS.length - 1)];

    document.getElementById('welcome-user').innerText = `Welcome, ${userData.username}!`;
    document.getElementById('dashboard-username').innerText = `${userData.username}`;
    document.getElementById('dashboard-level').innerText =
        `Level ${level} ${rank}${userData.grade ? ` • Grade ${userData.grade}` : ''}`;
    document.getElementById('dashboard-coins').innerHTML = `${coins} <i class="fas fa-coins"></i> Royal Coins`;
    document.getElementById('dashboard-xp-fill').style.width = `${xpPercentage}%`;

    const xpTextEl = document.getElementById('dashboard-xp-text');
    if (xpTextEl) {
        xpTextEl.textContent = `${xp} / ${xpForNextLevel} XP`;
    }

    const gradeSelector = document.getElementById('grade-selector');
    if (gradeSelector && userData.grade && !gradeSelector.value) {
        gradeSelector.value = String(userData.grade);
        gradeSelector.dispatchEvent(new Event('change'));
    }

    renderDailyMissions(userData);
    renderBadges(userData);
    renderSubjectProgress(userData);
}

export function showStudentPreview(studentData) {
    const modal = document.getElementById('student-preview-modal');
    const level = Math.max(1, studentData.level || 1);
    const xp = Math.max(0, studentData.xp || 0);
    const rank = RANKS[Math.min(level - 1, RANKS.length - 1)];
    const xpForNextLevel = level * 100;
    const xpPercentage = Math.min(100, Math.max(0, (xp / xpForNextLevel) * 100));

    const quizTotal = studentData.quizTotal || 0;
    const quizCorrect = studentData.quizCorrect || 0;
    const accuracy = quizTotal > 0 ? `${Math.round((quizCorrect / quizTotal) * 100)}%` : 'N/A';

    document.getElementById('student-preview-name').textContent = studentData.username;
    document.getElementById('student-preview-level').textContent =
        `Level ${level} ${rank} • ${studentData.grade ? `Grade ${studentData.grade}` : 'Unassigned Grade'}`;
    document.getElementById('student-preview-xp').style.width = `${xpPercentage}%`;
    document.getElementById('student-preview-coins').innerHTML = `${studentData.coins || 0} <i class="fas fa-coins"></i> Royal Coins`;
    document.getElementById('student-preview-classes').textContent = studentData.classesWatched || 0;
    document.getElementById('student-preview-quizzes').textContent = studentData.quizzesAttempted || 0;

    const gamesEl = document.getElementById('student-preview-games');
    const accEl = document.getElementById('student-preview-accuracy');
    if (gamesEl) gamesEl.textContent = studentData.gamesPlayed || 0;
    if (accEl) accEl.textContent = accuracy;

    modal.style.display = 'block';
}

export function updateTeacherDashboardStats(students) {
    const totalStudents = students.length;
    const totalEl = document.getElementById('total-students-stat');
    const avgEl = document.getElementById('average-level-stat');
    if (totalEl) totalEl.textContent = totalStudents;

    if (avgEl) {
        if (totalStudents > 0) {
            const totalLevels = students.reduce((sum, student) => sum + (student.level || 1), 0);
            avgEl.textContent = (totalLevels / totalStudents).toFixed(1);
        } else {
            avgEl.textContent = '0';
        }
    }
}
