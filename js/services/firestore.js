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
import { classScheduleData } from '../data/mockData.js';
import { showToast, sanitizeUrl, celebrate } from '../ui/helpers.js';
import { updateDashboard, showStudentPreview, updateTeacherDashboardStats, applyXpGain } from '../ui/dashboard.js';
import { renderTeacherTimetable } from '../features/timetable.js';
import { updateNavForAuth } from '../features/navigation.js';
import {
    isDemoMode,
    getDemoUser,
    updateDemoUser,
    getDemoStudents,
    addDemoStudent,
    removeDemoStudent,
    assignDemoStudentGrade,
    getDemoQuestions,
    addDemoQuestion,
    deleteDemoQuestion,
    getDemoClasses,
    addDemoClass,
    deleteDemoClass,
    getDemoAssignedTopics,
    toggleDemoAssignedTopic
} from './demoStore.js';

export function showConfirmDialog(title, message, onConfirm) {
    const confirmModal = document.getElementById('confirm-modal');
    const titleEl = document.getElementById('confirm-title');
    const textEl = document.getElementById('confirm-text');
    const yesBtn = document.getElementById('confirm-yes-btn');
    const noBtn = document.getElementById('confirm-no-btn');

    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = message;
    confirmModal.style.display = 'block';

    const cleanup = () => {
        yesBtn.removeEventListener('click', handleYes);
        noBtn.removeEventListener('click', handleNo);
    };

    const handleYes = async () => {
        confirmModal.style.display = 'none';
        cleanup();
        await onConfirm();
    };

    const handleNo = () => {
        confirmModal.style.display = 'none';
        cleanup();
    };

    yesBtn.addEventListener('click', handleYes, { once: true });
    noBtn.addEventListener('click', handleNo, { once: true });
}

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
        grade: role === 'student' ? 5 : null,
        level: 1,
        xp: 0,
        coins: 50,
        createdAt: new Date(),
        lastActive: new Date(),
        classesWatched: 0,
        quizzesAttempted: 0,
        gamesPlayed: 0,
        quizCorrect: 0,
        quizTotal: 0,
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
    if (!teacherRosterBody) return;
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
            students.push({ uid: docSnap.id, ...docSnap.data() });
        });
    }

    updateTeacherDashboardStats(students);

    if (students.length === 0) {
        teacherRosterBody.innerHTML = '<tr><td colspan="7">No students yet. Add a student above!</td></tr>';
        return;
    }

    students.forEach((student) => {
        const lastActive = student.lastActive?.seconds
            ? new Date(student.lastActive.seconds * 1000).toLocaleDateString()
            : 'Today';
        const row = document.createElement('tr');

        const nameTd = document.createElement('td');
        nameTd.textContent = student.username || 'Student';

        const gradeTd = document.createElement('td');
        const gradeSelect = document.createElement('select');
        gradeSelect.className = 'roster-grade-select';
        gradeSelect.setAttribute('aria-label', `Assign grade for ${student.username || 'Student'}`);

        const emptyOpt = document.createElement('option');
        emptyOpt.value = '';
        emptyOpt.textContent = 'Unassigned';
        gradeSelect.appendChild(emptyOpt);

        for (let g = 1; g <= 12; g++) {
            const opt = document.createElement('option');
            opt.value = String(g);
            opt.textContent = `Grade ${g}`;
            if (Number(student.grade) === g) opt.selected = true;
            gradeSelect.appendChild(opt);
        }

        gradeSelect.addEventListener('click', (e) => e.stopPropagation());
        gradeSelect.addEventListener('change', async (e) => {
            e.stopPropagation();
            const newGrade = e.target.value ? Number(e.target.value) : null;
            await assignStudentGrade(student.uid, newGrade);
            student.grade = newGrade;
            showToast(`Assigned ${student.username} to ${newGrade ? `Grade ${newGrade}` : 'Unassigned'}.`, 'success');
        });
        gradeTd.appendChild(gradeSelect);

        const levelTd = document.createElement('td');
        levelTd.textContent = String(student.level ?? 1);

        const xpTd = document.createElement('td');
        xpTd.textContent = String(student.xp ?? 0);

        const coinsTd = document.createElement('td');
        coinsTd.textContent = String(student.coins ?? 0);

        const activeTd = document.createElement('td');
        activeTd.textContent = lastActive;

        const actionTd = document.createElement('td');
        actionTd.className = 'roster-actions';

        const reviewBtn = document.createElement('button');
        reviewBtn.type = 'button';
        reviewBtn.className = 'btn btn-sm';
        reviewBtn.title = 'Review Performance';
        reviewBtn.innerHTML = '<i class="fas fa-chart-line"></i>';
        reviewBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showStudentPreview(student);
        });

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn btn-sm btn-danger';
        removeBtn.title = 'Remove Student';
        removeBtn.innerHTML = '<i class="fas fa-user-minus"></i>';
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showConfirmDialog(
                'Remove Student?',
                `Remove ${student.username || 'this student'} from the roster?`,
                async () => {
                    await removeStudentRecord(student.uid);
                    showToast(`${student.username || 'Student'} removed.`, 'success');
                    fetchAndDisplayStudents();
                }
            );
        });

        actionTd.appendChild(reviewBtn);
        actionTd.appendChild(removeBtn);

        row.appendChild(nameTd);
        row.appendChild(gradeTd);
        row.appendChild(levelTd);
        row.appendChild(xpTd);
        row.appendChild(coinsTd);
        row.appendChild(activeTd);
        row.appendChild(actionTd);

        row.addEventListener('click', () => showStudentPreview(student));
        teacherRosterBody.appendChild(row);
    });
}

export async function addStudentRecord({ username, email, grade, level }) {
    if (isDemoMode()) {
        addDemoStudent({ username, email, grade, level });
        showToast(`Added ${username} (Grade ${grade})!`, 'success');
        fetchAndDisplayStudents();
        return;
    }

    const db = getFirebaseDb();
    const appId = getAppId();
    const usersRef = collection(db, `artifacts/${appId}/users`);
    await addDoc(usersRef, {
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
        createdAt: new Date(),
        lastActive: new Date()
    });
    showToast(`Added ${username} (Grade ${grade})!`, 'success');
    fetchAndDisplayStudents();
}

export async function removeStudentRecord(uid) {
    if (isDemoMode()) {
        removeDemoStudent(uid);
        return;
    }
    const db = getFirebaseDb();
    const appId = getAppId();
    await deleteDoc(doc(db, `artifacts/${appId}/users`, uid));
}

export async function assignStudentGrade(uid, grade) {
    if (isDemoMode()) {
        assignDemoStudentGrade(uid, grade);
        return;
    }
    const db = getFirebaseDb();
    const appId = getAppId();
    await updateDoc(doc(db, `artifacts/${appId}/users`, uid), {
        grade: grade ? Number(grade) : null
    });
}

export async function getScheduleClasses() {
    if (isDemoMode()) {
        return getDemoClasses();
    }
    try {
        const db = getFirebaseDb();
        const appId = getAppId();
        const classesRef = collection(db, `artifacts/${appId}/classes`);
        const snap = await getDocs(classesRef);
        const custom = [];
        snap.forEach(d => custom.push({ id: d.id, ...d.data(), custom: true }));
        return [...classScheduleData, ...custom];
    } catch {
        return [...classScheduleData];
    }
}

export async function addScheduleClass(classItem) {
    if (isDemoMode()) {
        addDemoClass(classItem);
        return;
    }
    const db = getFirebaseDb();
    const appId = getAppId();
    await addDoc(collection(db, `artifacts/${appId}/classes`), {
        ...classItem,
        grade: Number(classItem.grade),
        createdAt: new Date()
    });
}

export async function deleteScheduleClass(classId) {
    if (isDemoMode()) {
        deleteDemoClass(classId);
        return;
    }
    const db = getFirebaseDb();
    const appId = getAppId();
    await deleteDoc(doc(db, `artifacts/${appId}/classes`, String(classId)));
}

export async function getAssignedTopicsMap() {
    if (isDemoMode()) {
        return getDemoAssignedTopics();
    }
    try {
        const db = getFirebaseDb();
        const appId = getAppId();
        const snap = await getDocs(collection(db, `artifacts/${appId}/assignments`));
        const map = {};
        snap.forEach(d => {
            map[d.id] = d.data().topics || [];
        });
        return map;
    } catch {
        return {};
    }
}

export async function toggleAssignedTopic(grade, subject, topic) {
    if (isDemoMode()) {
        return toggleDemoAssignedTopic(grade, subject, topic);
    }
    const db = getFirebaseDb();
    const appId = getAppId();
    const key = `${grade}_${subject}`;
    const ref = doc(db, `artifacts/${appId}/assignments`, key);
    const snap = await getDoc(ref);
    const current = snap.exists() ? (snap.data().topics || []) : [];
    const exists = current.includes(topic);
    const next = exists ? current.filter(t => t !== topic) : [...current, topic];
    await setDoc(ref, { grade: Number(grade), subject, topics: next });
    return !exists;
}

export async function fetchAndDisplayQuestions() {
    const questionListBody = document.getElementById('question-list-body');
    if (!questionListBody) return;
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
        deleteBtn.className = 'btn btn-sm btn-danger delete-question-btn';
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
    showConfirmDialog(
        'Are you sure?',
        'Do you really want to delete this question?',
        async () => {
            if (isDemoMode()) {
                deleteDemoQuestion(questionId);
                showToast("Question deleted (Demo Mode)!", "success");
                fetchAndDisplayQuestions();
                return;
            }
            const db = getFirebaseDb();
            const appId = getAppId();
            try {
                await deleteDoc(doc(db, `artifacts/${appId}/quizzes`, questionId));
                showToast("Question deleted successfully!", "success");
                fetchAndDisplayQuestions();
            } catch {
                showToast("Failed to delete question.", "error");
            }
        }
    );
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

export async function recordQuizOutcome(correctCount, totalCount) {
    if (isDemoMode()) {
        const updated = updateDemoUser(u => ({
            ...u,
            quizCorrect: (u.quizCorrect || 0) + correctCount,
            quizTotal: (u.quizTotal || 0) + totalCount
        }));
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
        await updateDoc(userRef, {
            quizCorrect: increment(correctCount),
            quizTotal: increment(totalCount)
        });
    } catch {
        // Ignore non-critical metric update error
    }
}

export async function awardGameCompletion(xpDelta, coinsDelta) {
    if (isDemoMode()) {
        let leveledUp = false;
        const updated = updateDemoUser(u => {
            const next = applyXpGain(u.level, u.xp, xpDelta);
            leveledUp = next.leveledUp;
            return {
                ...u,
                level: next.level,
                xp: next.xp,
                coins: (u.coins || 0) + coinsDelta,
                gamesPlayed: (u.gamesPlayed || 0) + 1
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
            gamesPlayed: increment(1),
            lastActive: new Date()
        });
        if (next.leveledUp) {
            showToast("Level Up! You reached a new Royal Rank!", "success");
            celebrate();
        }
        fetchUserData(user);
    } catch {
        showToast("Could not save game rewards.", "error");
    }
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
