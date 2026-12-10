// Ephemeral in-memory / sessionStorage demo state when Firebase is not configured or expired.
const DEMO_STORAGE_KEY = 'studiq_demo_session';

const initialDemoStudents = [
    {
        uid: 'demo-student-1',
        username: 'Aarav',
        role: 'student',
        level: 3,
        xp: 140,
        coins: 320,
        classesWatched: 4,
        quizzesAttempted: 3,
        watchedClassIds: ['1', '2'],
        lastActive: { seconds: Math.floor(Date.now() / 1000) }
    },
    {
        uid: 'demo-student-2',
        username: 'Diya',
        role: 'student',
        level: 5,
        xp: 280,
        coins: 610,
        classesWatched: 7,
        quizzesAttempted: 6,
        watchedClassIds: ['3', '5', '8'],
        lastActive: { seconds: Math.floor(Date.now() / 1000) - 86400 }
    }
];

let demoQuestions = [
    {
        id: 'demo-q1',
        title: 'Royal Science',
        subject: 'Science',
        question: 'What gas do plants absorb from the atmosphere for photosynthesis?',
        options: [
            { id: 'option0', text: 'Oxygen' },
            { id: 'option1', text: 'Carbon Dioxide' },
            { id: 'option2', text: 'Nitrogen' }
        ],
        correctAnswer: 'option1'
    }
];

export function isDemoMode() {
    return Boolean(getDemoUser());
}

export function getDemoUser() {
    try {
        const raw = sessionStorage.getItem(DEMO_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function startDemoSession(role = 'student', username = '') {
    const cleanName = (username || '').trim() || (role === 'teacher' ? 'Professor Demo' : 'Royal Explorer');
    const user = {
        uid: `demo-${role}`,
        username: cleanName,
        role,
        level: role === 'teacher' ? 10 : 2,
        xp: role === 'teacher' ? 0 : 60,
        coins: role === 'teacher' ? 0 : 150,
        classesWatched: role === 'teacher' ? 0 : 1,
        quizzesAttempted: role === 'teacher' ? 0 : 1,
        watchedClassIds: []
    };
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(user));
    return user;
}

export function updateDemoUser(updater) {
    const user = getDemoUser();
    if (!user) return null;
    const updated = updater({ ...user });
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
    return updated;
}

export function clearDemoSession() {
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
}

export function getDemoStudents() {
    return initialDemoStudents;
}

export function getDemoQuestions() {
    return demoQuestions;
}

export function addDemoQuestion(questionData) {
    const created = {
        ...questionData,
        id: `demo-q-${Date.now()}`
    };
    demoQuestions.push(created);
    return created;
}

export function deleteDemoQuestion(questionId) {
    demoQuestions = demoQuestions.filter(q => q.id !== questionId);
}
