const RANKS = ["Page", "Squire", "Knight", "Baron", "Duke", "Royal Scholar"];

export function updateDashboard(userData) {
    const xpForNextLevel = userData.level * 100;
    const xpPercentage = (userData.xp / xpForNextLevel) * 100;
    const rank = RANKS[Math.min(userData.level - 1, RANKS.length - 1)];

    document.getElementById('welcome-user').innerText = `Welcome, ${userData.username}!`;
    document.getElementById('dashboard-username').innerText = `${userData.username}`;
    document.getElementById('dashboard-level').innerText = `Level ${userData.level} ${rank}`;
    document.getElementById('dashboard-coins').innerHTML = `${userData.coins} <i class="fas fa-coins"></i> Royal Coins`;
    document.getElementById('dashboard-xp-fill').style.width = `${xpPercentage}%`;
}

export function showStudentPreview(studentData) {
    const modal = document.getElementById('student-preview-modal');
    const rank = RANKS[Math.min(studentData.level - 1, RANKS.length - 1)];
    const xpForNextLevel = studentData.level * 100;
    const xpPercentage = (studentData.xp / xpForNextLevel) * 100;

    document.getElementById('student-preview-name').textContent = studentData.username;
    document.getElementById('student-preview-level').textContent = `Level ${studentData.level} ${rank}`;
    document.getElementById('student-preview-xp').style.width = `${xpPercentage}%`;
    document.getElementById('student-preview-coins').innerHTML = `${studentData.coins} <i class="fas fa-coins"></i> Royal Coins`;
    document.getElementById('student-preview-classes').textContent = studentData.classesWatched || 0;
    document.getElementById('student-preview-quizzes').textContent = studentData.quizzesAttempted || 0;

    modal.style.display = 'block';
}

export function updateTeacherDashboardStats(students) {
    const totalStudents = students.length;
    document.getElementById('total-students-stat').textContent = totalStudents;

    if (totalStudents > 0) {
        const totalLevels = students.reduce((sum, student) => sum + student.level, 0);
        const averageLevel = (totalLevels / totalStudents).toFixed(1);
        document.getElementById('average-level-stat').textContent = averageLevel;
    } else {
        document.getElementById('average-level-stat').textContent = '0';
    }
}
