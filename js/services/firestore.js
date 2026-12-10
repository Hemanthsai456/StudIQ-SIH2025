import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    increment,
    collection,
    query,
    where,
    getDocs,
    addDoc,
    deleteDoc,
    arrayUnion
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { signOut } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirebaseAuth, getFirebaseDb, getAppId } from '../config/firebase.js';
import { showToast, sanitizeUrl, celebrate } from '../ui/helpers.js';
import { updateDashboard, showStudentPreview, updateTeacherDashboardStats, applyXpGain } from '../ui/dashboard.js';
import { renderTeacherTimetable } from '../features/timetable.js';
import { updateNavForAuth } from '../features/navigation.js';
import {
    isDemoMode,
    getDemoUser,
    updateDemoUser,
    getDemoStudents,
    getDemoQuestions,
    addDemoQuestion,
    deleteDemoQuestion
} from './demoStore.js';

export function renderRoleView(userData) {
    const studentView = document.getElementById('student-view');
    const teacherView = document.getElementById('teacher-view');

    updateNavForAuth(userData.role);

    if (userData.role === 'teacher') {
        studentView.style.display = 'none';
        teacherView.style.display = 'block';
        document.getElementById('teacher-dashboard').style.display = 'block';
        document.getElementById('teacher-welcome').innerText = `Welcome back, Professor ${userData.username}!`;
        fetchAndDisplayStudents();
        fetchAndDisplayQuestions();
        renderTeacherTimetable();
    } else {
        teacherView.style.display = 'none';
        studentView.style.display = 'block';
        document.getElementById('dashboard').style.display = 'block';
        updateDashboard(userData);
    }
}

export async function setupUserDocument(user, username, role) {
    const db = getFirebaseDb();
    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    const userData = {
        uid: user.uid,
        email: user.email,
        username,
        role,
        level: 1,
        xp: 0,
        coins: 50,
        createdAt: new Date(),
        lastActive: new Date(),
        classesWatched: 0,
        quizzesAttempted: 0,
        watchedClassIds: []
    };
    await setDoc(userRef, userData);
    return userData;
}

export async function fetchUserData(user) {
    if (isDemoMode()) {
        const demoUser = getDemoUser();
        if (demoUser) renderRoleView(demoUser);
        return;
    }

    const db = getFirebaseDb();
    const auth = getFirebaseAuth();
    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
        renderRoleView(docSnap.data());
    } else {
        showToast("User data not found. Logging out.", "error");
        await signOut(auth);
    }
}

export async function fetchAndDisplayStudents() {
    const teacherRosterBody = document.getElementById('teacher-roster-body');
    teacherRosterBody.innerHTML = '';

    let students = [];
    if (isDemoMode()) {
        students = getDemoStudents();
    } else {
        const db = getFirebaseDb();
        const appId = getAppId();
        const usersRef = collection(db, `artifacts/${appId}/users`);
        const q = query(usersRef, where("role", "==", "student"));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((docSnap) => {
            students.push(docSnap.data());
        });
    }

    updateTeacherDashboardStats(students);

    if (students.length === 0) {
        teacherRosterBody.innerHTML = '<tr><td colspan="5">No students have signed up yet.</td></tr>';
        return;
    }

    students.forEach((student) => {
        const lastActive = student.lastActive
            ? new Date(student.lastActive.seconds * 1000).toLocaleDateString()
            : 'Never';
        const row = document.createElement('tr');

        const cells = [
            student.username || 'Student',
            String(student.level ?? 1),
            String(student.xp ?? 0),
            String(student.coins ?? 0),
            lastActive
        ];
        cells.forEach(val => {
            const td = document.createElement('td');
            td.textContent = val;
            row.appendChild(td);
        });

        row.addEventListener('click', () => showStudentPreview(student));
        teacherRosterBody.appendChild(row);
    });
}

export async function fetchAndDisplayQuestions() {
    const questionListBody = document.getElementById('question-list-body');
    questionListBody.innerHTML = '';

    const questions = [];
    if (isDemoMode()) {
        questions.push(...getDemoQuestions());
    } else {
        const db = getFirebaseDb();
        const appId = getAppId();
        const questionsRef = collection(db, `artifacts/${appId}/quizzes`);
        const querySnapshot = await getDocs(questionsRef);
        querySnapshot.forEach((docSnap) => {
            questions.push({ id: docSnap.id, ...docSnap.data() });
        });
    }

    const totalQuizzesEl = document.getElementById('total-quizzes-stat');
    if (totalQuizzesEl) totalQuizzesEl.textContent = questions.length;

    if (questions.length === 0) {
        questionListBody.innerHTML = '<tr><td colspan="3">No questions added yet. Create one!</td></tr>';
        return;
    }

    questions.forEach((question) => {
        const row = document.createElement('tr');

        const subjectTd = document.createElement('td');
        subjectTd.textContent = question.subject || 'General';

        const questionTd = document.createElement('td');
        const qText = question.question || '';
        questionTd.textContent = qText.length > 30 ? `${qText.substring(0, 30)}...` : qText;

        const actionTd = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn delete-question-btn';
        deleteBtn.style.cssText = 'padding: 5px 10px; font-size: 0.8rem; background: var(--royal-red);';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.addEventListener('click', () => confirmDeleteQuestion(question.id));
        actionTd.appendChild(deleteBtn);

        row.appendChild(subjectTd);
        row.appendChild(questionTd);
        row.appendChild(actionTd);
        questionListBody.appendChild(row);
    });
}

export async function addNewQuestion(questionData) {
    const addQuestionModal = document.getElementById('add-question-modal');
    const addQuestionForm = document.getElementById('add-question-form');

    if (isDemoMode()) {
        addDemoQuestion(questionData);
        showToast("Question added (Demo Mode)!", "success");
        fetchAndDisplayQuestions();
        addQuestionModal.style.display = 'none';
        addQuestionForm.reset();
        return;
    }

    const db = getFirebaseDb();
    const auth = getFirebaseAuth();
    const appId = getAppId();
    const questionsRef = collection(db, `artifacts/${appId}/quizzes`);

    try {
        await addDoc(questionsRef, {
            ...questionData,
            createdAt: new Date(),
            createdBy: auth.currentUser.uid
        });
        showToast("Question added successfully!", "success");
        fetchAndDisplayQuestions();
        addQuestionModal.style.display = 'none';
        addQuestionForm.reset();
    } catch {
        showToast("Failed to add question.", "error");
    }
}

export function confirmDeleteQuestion(questionId) {
    const confirmModal = document.getElementById('confirm-modal');
    confirmModal.style.display = 'block';

    const yesBtn = document.getElementById('confirm-yes-btn');
    const noBtn = document.getElementById('confirm-no-btn');

    const handleYes = async () => {
        if (isDemoMode()) {
            deleteDemoQuestion(questionId);
            showToast("Question deleted (Demo Mode)!", "success");
            fetchAndDisplayQuestions();
            confirmModal.style.display = 'none';
            cleanup();
            return;
        }

        const db = getFirebaseDb();
        const appId = getAppId();
        const questionRef = doc(db, `artifacts/${appId}/quizzes`, questionId);
        try {
            await deleteDoc(questionRef);
            showToast("Question deleted successfully!", "success");
            fetchAndDisplayQuestions();
        } catch {
            showToast("Failed to delete question.", "error");
        }
        confirmModal.style.display = 'none';
        cleanup();
    };

    const handleNo = () => {
        confirmModal.style.display = 'none';
        cleanup();
    };

    const cleanup = () => {
        yesBtn.removeEventListener('click', handleYes);
        noBtn.removeEventListener('click', handleNo);
    };

    yesBtn.addEventListener('click', handleYes, { once: true });
    noBtn.addEventListener('click', handleNo, { once: true });
}

export async function awardLearningPoints() {
    if (isDemoMode()) {
        let leveledUp = false;
        const updated = updateDemoUser(u => {
            const next = applyXpGain(u.level, u.xp, 10);
            leveledUp = next.leveledUp;
            return {
                ...u,
                level: next.level,
                xp: next.xp,
                coins: (u.coins || 0) + 5
            };
        });
        showToast(leveledUp ? "Level Up! +10 XP & +5 Coins!" : "+10 XP and +5 Coins!", "success");
        if (leveledUp) celebrate();
        if (updated) updateDashboard(updated);
        return;
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const user = auth.currentUser;
    if (!user) return;

    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    try {
        const snap = await getDoc(userRef);
        const current = snap.exists() ? snap.data() : { level: 1, xp: 0 };
        const next = applyXpGain(current.level, current.xp, 10);
        await updateDoc(userRef, {
            level: next.level,
            xp: next.xp,
            coins: increment(5),
            lastActive: new Date()
        });
        showToast(next.leveledUp ? "Level Up! +10 XP & +5 Coins!" : "+10 XP and +5 Coins!", "success");
        if (next.leveledUp) celebrate();
        fetchUserData(user);
    } catch {
        showToast("Could not update progress.", "error");
    }
}

export async function recordWatchedClass(e) {
    e.preventDefault();
    const classId = e.currentTarget.dataset.classId;
    const safeUrl = sanitizeUrl(e.currentTarget.dataset.url);

    if (isDemoMode()) {
        const user = getDemoUser();
        if (user.watchedClassIds && user.watchedClassIds.includes(classId)) {
            showToast("You've already earned credit for this class!", 'info');
        } else {
            let leveledUp = false;
            const updated = updateDemoUser(u => {
                const next = applyXpGain(u.level, u.xp, 15);
                leveledUp = next.leveledUp;
                return {
                    ...u,
                    level: next.level,
                    xp: next.xp,
                    classesWatched: (u.classesWatched || 0) + 1,
                    coins: (u.coins || 0) + 10,
                    watchedClassIds: [...(u.watchedClassIds || []), classId]
                };
            });
            showToast(leveledUp ? "Level Up! +15 XP & +10 Coins!" : "Great job watching a class! +15XP & +10 Coins!", "success");
            if (leveledUp) celebrate();
            if (updated) updateDashboard(updated);
        }
        if (safeUrl) window.open(safeUrl, '_blank', 'noopener,noreferrer');
        return;
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const user = auth.currentUser;
    if (!user) return;

    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
        const userData = docSnap.data();
        if (userData.watchedClassIds && userData.watchedClassIds.includes(classId)) {
            showToast("You've already earned credit for this class!", 'info');
        } else {
            const next = applyXpGain(userData.level, userData.xp, 15);
            await updateDoc(userRef, {
                classesWatched: increment(1),
                level: next.level,
                xp: next.xp,
                coins: increment(10),
                watchedClassIds: arrayUnion(classId)
            });
            showToast(next.leveledUp ? "Level Up! +15 XP & +10 Coins!" : "Great job watching a class! +15XP & +10 Coins!", "success");
            if (next.leveledUp) celebrate();
            fetchUserData(user);
        }
    }
    if (safeUrl) window.open(safeUrl, '_blank', 'noopener,noreferrer');
}

export async function incrementQuizzesAttempted() {
    if (isDemoMode()) {
        updateDemoUser(u => ({
            ...u,
            quizzesAttempted: (u.quizzesAttempted || 0) + 1
        }));
        return true;
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const user = auth.currentUser;
    if (!user) return false;

    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    await updateDoc(userRef, { quizzesAttempted: increment(1) });
    return true;
}

export async function getQuizQuestionsFromFirestore() {
    if (isDemoMode()) {
        return getDemoQuestions();
    }

    const db = getFirebaseDb();
    const appId = getAppId();
    const questionsRef = collection(db, `artifacts/${appId}/quizzes`);
    const querySnapshot = await getDocs(questionsRef);

    const questions = [];
    if (!querySnapshot.empty) {
        querySnapshot.forEach((docSnap) => {
            const questionData = docSnap.data();
            questions.push({
                id: docSnap.id,
                title: questionData.title,
                question: questionData.question,
                options: questionData.options,
                correctAnswer: questionData.correctAnswer
            });
        });
    }
    return questions;
}

export async function awardQuizPoints(xpDelta, coinsDelta) {
    if (isDemoMode()) {
        let leveledUp = false;
        const updated = updateDemoUser(u => {
            const next = applyXpGain(u.level, u.xp, xpDelta);
            leveledUp = next.leveledUp;
            return {
                ...u,
                level: next.level,
                xp: next.xp,
                coins: (u.coins || 0) + coinsDelta
            };
        });
        if (leveledUp) {
            showToast("Level Up! You reached a new Royal Rank!", "success");
            celebrate();
        }
        if (updated) updateDashboard(updated);
        return;
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const user = auth.currentUser;
    if (!user) return;

    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    try {
        const snap = await getDoc(userRef);
        const current = snap.exists() ? snap.data() : { level: 1, xp: 0 };
        const next = applyXpGain(current.level, current.xp, xpDelta);
        await updateDoc(userRef, {
            level: next.level,
            xp: next.xp,
            coins: increment(coinsDelta),
            lastActive: new Date()
        });
        if (next.leveledUp) {
            showToast("Level Up! You reached a new Royal Rank!", "success");
            celebrate();
        }
        fetchUserData(user);
    } catch {
        showToast("Could not save your score.", "error");
    }
}
