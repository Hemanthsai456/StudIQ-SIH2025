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
import { showToast } from '../ui/helpers.js';
import { updateDashboard, showStudentPreview, updateTeacherDashboardStats } from '../ui/dashboard.js';
import { renderTeacherTimetable } from '../features/timetable.js';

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
    const db = getFirebaseDb();
    const auth = getFirebaseAuth();
    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    const docSnap = await getDoc(userRef);

    const studentView = document.getElementById('student-view');
    const teacherView = document.getElementById('teacher-view');

    if (docSnap.exists()) {
        const userData = docSnap.data();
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
    } else {
        console.log("No such document! Might be a new user in an inconsistent state.");
        showToast("User data not found. Logging out.", "error");
        await signOut(auth);
    }
}

export async function fetchAndDisplayStudents() {
    const db = getFirebaseDb();
    const appId = getAppId();
    const usersRef = collection(db, `artifacts/${appId}/users`);
    const q = query(usersRef, where("role", "==", "student"));
    const querySnapshot = await getDocs(q);
    const teacherRosterBody = document.getElementById('teacher-roster-body');
    teacherRosterBody.innerHTML = '';

    const students = [];
    querySnapshot.forEach((docSnap) => {
        students.push(docSnap.data());
    });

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
        row.innerHTML = `
            <td>${student.username}</td>
            <td>${student.level}</td>
            <td>${student.xp}</td>
            <td>${student.coins}</td>
            <td>${lastActive}</td>
        `;
        row.addEventListener('click', () => showStudentPreview(student));
        teacherRosterBody.appendChild(row);
    });
}

export async function fetchAndDisplayQuestions(onDeleteClick = null) {
    const db = getFirebaseDb();
    const appId = getAppId();
    const questionsRef = collection(db, `artifacts/${appId}/quizzes`);
    const querySnapshot = await getDocs(questionsRef);
    const questionListBody = document.getElementById('question-list-body');
    questionListBody.innerHTML = '';

    if (querySnapshot.empty) {
        questionListBody.innerHTML = '<tr><td colspan="3">No questions added yet. Create one!</td></tr>';
        return;
    }

    querySnapshot.forEach((docSnap) => {
        const question = docSnap.data();
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${question.subject}</td>
            <td>${question.question.substring(0, 30)}...</td>
            <td>
                <button class="btn delete-question-btn" data-question-id="${docSnap.id}" style="padding: 5px 10px; font-size: 0.8rem; background: var(--royal-red);">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        const deleteBtn = row.querySelector('.delete-question-btn');
        deleteBtn.addEventListener('click', () => {
            if (onDeleteClick) {
                onDeleteClick(docSnap.id);
            } else {
                confirmDeleteQuestion(docSnap.id);
            }
        });
        questionListBody.appendChild(row);
    });
}

export async function addNewQuestion(questionData) {
    const db = getFirebaseDb();
    const auth = getFirebaseAuth();
    const appId = getAppId();
    const questionsRef = collection(db, `artifacts/${appId}/quizzes`);
    const addQuestionModal = document.getElementById('add-question-modal');
    const addQuestionForm = document.getElementById('add-question-form');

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
    } catch (error) {
        console.error("Error adding question: ", error);
        showToast("Failed to add question.", "error");
    }
}

export function confirmDeleteQuestion(questionId) {
    const confirmModal = document.getElementById('confirm-modal');
    confirmModal.style.display = 'block';

    const yesBtn = document.getElementById('confirm-yes-btn');
    const noBtn = document.getElementById('confirm-no-btn');

    const handleYes = async () => {
        const db = getFirebaseDb();
        const appId = getAppId();
        const questionRef = doc(db, `artifacts/${appId}/quizzes`, questionId);
        try {
            await deleteDoc(questionRef);
            showToast("Question deleted successfully!", "success");
            fetchAndDisplayQuestions();
        } catch (error) {
            console.error("Error deleting question: ", error);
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
    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const user = auth.currentUser;
    if (!user) return;

    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    try {
        await updateDoc(userRef, {
            xp: increment(10),
            coins: increment(5),
            lastActive: new Date()
        });
        showToast("+10 XP and +5 Coins!", "success");
        fetchUserData(user);
    } catch (error) {
        console.error("Error updating XP/Coins: ", error);
        showToast("Could not update progress.", "error");
    }
}

export async function recordWatchedClass(e) {
    e.preventDefault();
    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const user = auth.currentUser;
    if (!user) return;

    const classId = e.currentTarget.dataset.classId;
    const url = e.currentTarget.dataset.url;

    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
        const userData = docSnap.data();
        if (userData.watchedClassIds && userData.watchedClassIds.includes(classId)) {
            showToast("You've already earned credit for this class!", 'info');
        } else {
            await updateDoc(userRef, {
                classesWatched: increment(1),
                xp: increment(15),
                coins: increment(10),
                watchedClassIds: arrayUnion(classId)
            });
            showToast("Great job watching a class! +15XP & +10 Coins!", "success");
            fetchUserData(user);
        }
    }
    window.open(url, '_blank');
}

export async function incrementQuizzesAttempted() {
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
    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const user = auth.currentUser;
    if (!user) return;

    const appId = getAppId();
    const userRef = doc(db, `artifacts/${appId}/users`, user.uid);
    try {
        await updateDoc(userRef, {
            xp: increment(xpDelta),
            coins: increment(coinsDelta),
            lastActive: new Date()
        });
        fetchUserData(user);
    } catch (error) {
        console.error("Error updating score:", error);
        showToast("Could not save your score.", "error");
    }
}
