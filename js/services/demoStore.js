import { classScheduleData } from '../data/mockData.js';

const DEMO_STORAGE_KEY = 'studiq_demo_session';
const DEMO_STUDENTS_KEY = 'studiq_demo_students';
const DEMO_CLASSES_KEY = 'studiq_demo_classes';
const DEMO_ASSIGNMENTS_KEY = 'studiq_demo_assignments';
const DEMO_QUESTIONS_KEY = 'studiq_demo_questions';

const defaultDemoStudents = [
    {
        uid: 'demo-student-1',
        username: 'Aarav',
        email: 'aarav@studiq.demo',
        role: 'student',
        grade: 5,
        level: 3,
        xp: 140,
        coins: 320,
        classesWatched: 4,
        quizzesAttempted: 3,
        gamesPlayed: 2,
        quizCorrect: 12,
        quizTotal: 15,
        watchedClassIds: ['1', '2'],
        lastActive: { seconds: Math.floor(Date.now() / 1000) }
    },
    {
        uid: 'demo-student-2',
        username: 'Diya',
        email: 'diya@studiq.demo',
        role: 'student',
        grade: 8,
        level: 5,
        xp: 280,
        coins: 610,
        classesWatched: 7,
        quizzesAttempted: 6,
        gamesPlayed: 4,
        quizCorrect: 26,
        quizTotal: 30,
        watchedClassIds: ['3', '5', '8'],
        lastActive: { seconds: Math.floor(Date.now() / 1000) - 86400 }
    }
];

const defaultDemoQuestions = [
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

function readJson(key, fallback) {
    try {
        const raw = sessionStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function writeJson(key, value) {
    try {
        sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Ignore storage quota errors
    }
}

export function isDemoMode() {
    return Boolean(getDemoUser());
}

export function getDemoUser() {
    return readJson(DEMO_STORAGE_KEY, null);
}

export function startDemoSession(role = 'student', username = '') {
    const cleanName = (username || '').trim() || (role === 'teacher' ? 'Professor Demo' : 'Royal Explorer');
    const user = {
        uid: `demo-${role}`,
        username: cleanName,
        role,
        grade: role === 'student' ? 5 : null,
        level: role === 'teacher' ? 10 : 2,
        xp: role === 'teacher' ? 0 : 60,
        coins: role === 'teacher' ? 0 : 150,
        classesWatched: role === 'teacher' ? 0 : 1,
        quizzesAttempted: role === 'teacher' ? 0 : 1,
        gamesPlayed: 0,
        quizCorrect: 0,
        quizTotal: 0,
        watchedClassIds: []
    };
    writeJson(DEMO_STORAGE_KEY, user);
    return user;
}

export function updateDemoUser(updater) {
    const user = getDemoUser();
    if (!user) return null;
    const updated = updater({ ...user });
    writeJson(DEMO_STORAGE_KEY, updated);
    return updated;
}

export function clearDemoSession() {
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
}

export function getDemoStudents() {
    const stored = readJson(DEMO_STUDENTS_KEY, null);
    if (stored) return stored;
    writeJson(DEMO_STUDENTS_KEY, defaultDemoStudents);
    return defaultDemoStudents;
}

export function addDemoStudent({ username, email, grade, level = 1 }) {
    const students = getDemoStudents();
    const newStudent = {
        uid: `demo-student-${Date.now()}`,
        username,
        email,
        role: 'student',
        grade: Number(grade) || 1,
        level: Math.max(1, Number(level) || 1),
        xp: 0,
        coins: 50,
        classesWatched: 0,
        quizzesAttempted: 0,
        gamesPlayed: 0,
        quizCorrect: 0,
        quizTotal: 0,
        watchedClassIds: [],
        lastActive: { seconds: Math.floor(Date.now() / 1000) }
    };
    const next = [...students, newStudent];
    writeJson(DEMO_STUDENTS_KEY, next);
    return newStudent;
}

export function removeDemoStudent(uid) {
    const next = getDemoStudents().filter(s => s.uid !== uid);
    writeJson(DEMO_STUDENTS_KEY, next);
}

export function assignDemoStudentGrade(uid, grade) {
    const next = getDemoStudents().map(s =>
        s.uid === uid ? { ...s, grade: Number(grade) } : s
    );
    writeJson(DEMO_STUDENTS_KEY, next);
}

export function getDemoQuestions() {
    const stored = readJson(DEMO_QUESTIONS_KEY, null);
    if (stored) return stored;
    writeJson(DEMO_QUESTIONS_KEY, defaultDemoQuestions);
    return defaultDemoQuestions;
}

export function addDemoQuestion(questionData) {
    const current = getDemoQuestions();
    const created = {
        ...questionData,
        id: `demo-q-${Date.now()}`
    };
    writeJson(DEMO_QUESTIONS_KEY, [...current, created]);
    return created;
}

export function deleteDemoQuestion(questionId) {
    const next = getDemoQuestions().filter(q => q.id !== questionId);
    writeJson(DEMO_QUESTIONS_KEY, next);
}

export function getDemoClasses() {
    const stored = readJson(DEMO_CLASSES_KEY, null);
    if (stored) return stored;
    writeJson(DEMO_CLASSES_KEY, classScheduleData);
    return [...classScheduleData];
}

export function addDemoClass(classItem) {
    const current = getDemoClasses();
    const created = {
        ...classItem,
        id: `cls-${Date.now()}`,
        grade: Number(classItem.grade)
    };
    const next = [...current, created];
    writeJson(DEMO_CLASSES_KEY, next);
    return created;
}

export function deleteDemoClass(classId) {
    const next = getDemoClasses().filter(c => String(c.id) !== String(classId));
    writeJson(DEMO_CLASSES_KEY, next);
}

export function getDemoAssignedTopics() {
    return readJson(DEMO_ASSIGNMENTS_KEY, {});
}

export function toggleDemoAssignedTopic(grade, subject, topic) {
    const all = getDemoAssignedTopics();
    const key = `${grade}_${subject}`;
    const list = all[key] || [];
    const exists = list.includes(topic);
    const updatedList = exists ? list.filter(t => t !== topic) : [...list, topic];
    const next = { ...all, [key]: updatedList };
    writeJson(DEMO_ASSIGNMENTS_KEY, next);
    return !exists;
}
