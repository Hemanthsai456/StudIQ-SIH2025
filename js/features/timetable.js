import { classScheduleData, syllabusData } from '../data/mockData.js';
import { showToast } from '../ui/helpers.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export function populateSelectors() {
    const studentGradeSelector = document.getElementById('grade-selector');
    const teacherGradeSelector = document.getElementById('class-grade');
    const studentSubjectSelector = document.getElementById('subject-selector');

    studentGradeSelector.innerHTML = '<option value="">Select Your Grade</option>';
    teacherGradeSelector.innerHTML = '';
    studentSubjectSelector.innerHTML = '<option value="All">All Subjects</option>';

    for (let i = 1; i <= 12; i++) {
        const option = `<option value="${i}">Grade ${i}</option>`;
        studentGradeSelector.innerHTML += option;
        teacherGradeSelector.innerHTML += option;
    }

    Object.keys(syllabusData).forEach(subject => {
        const option = `<option value="${subject}">${subject}</option>`;
        studentSubjectSelector.innerHTML += option;
    });
}

export function renderStudentTimetable(grade, subject = 'All', onClassWatch = null) {
    const container = document.getElementById('student-timetable');
    let html = '';

    let filteredClasses = classScheduleData.filter(c => c.grade == grade);
    if (subject !== 'All') {
        filteredClasses = filteredClasses.filter(c => c.subject === subject);
    }

    if (filteredClasses.length === 0 && grade) {
        container.innerHTML = `<p>No ${subject === 'All' ? '' : subject} classes scheduled for this grade yet. Check back later!</p>`;
        return;
    } else if (!grade) {
        container.innerHTML = '<p>Please select your grade to see the class schedule.</p>';
        return;
    }

    DAYS.forEach(day => {
        html += `<div class="timetable-day"><h4>${day}</h4>`;
        const classesForDay = filteredClasses.filter(c => c.day === day);
        if (classesForDay.length > 0) {
            classesForDay.forEach(c => {
                html += `<div class="timetable-class"><a href="#" data-class-id="${c.id}" data-url="${c.url}"><strong>${c.subject}:</strong><br>${c.title}</a></div>`;
            });
        } else {
            html += '<p style="font-size: 0.9rem; color: var(--text-muted);">No classes today.</p>';
        }
        html += '</div>';
    });
    container.innerHTML = html;

    if (onClassWatch) {
        container.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', onClassWatch);
        });
    }
}

export function renderTeacherTimetable() {
    const container = document.getElementById('teacher-timetable');
    let html = '';

    DAYS.forEach(day => {
        html += `<div class="timetable-day"><h4>${day}</h4>`;
        const classesForDay = classScheduleData
            .filter(c => c.day === day)
            .sort((a, b) => a.grade - b.grade);
        if (classesForDay.length > 0) {
            classesForDay.forEach(c => {
                html += `<div class="timetable-class"><strong>Grade ${c.grade} ${c.subject}:</strong><br><a href="${c.url}" target="_blank">${c.title}</a></div>`;
            });
        } else {
            html += '<p style="font-size: 0.9rem; color: var(--text-muted);">No classes today.</p>';
        }
        html += '</div>';
    });
    container.innerHTML = html;
}

export function setupTimetableListeners(onClassWatch) {
    const studentGradeSelector = document.getElementById('grade-selector');
    const studentSubjectSelector = document.getElementById('subject-selector');

    const updateFilter = () => {
        renderStudentTimetable(
            studentGradeSelector.value,
            studentSubjectSelector.value,
            onClassWatch
        );
    };

    if (studentGradeSelector) {
        studentGradeSelector.addEventListener('change', updateFilter);
    }
    if (studentSubjectSelector) {
        studentSubjectSelector.addEventListener('change', updateFilter);
    }

    const uploadClassForm = document.getElementById('upload-class-form');
    if (uploadClassForm) {
        uploadClassForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newClass = {
                id: classScheduleData.length + 1,
                grade: document.getElementById('class-grade').value,
                day: document.getElementById('class-day').value,
                subject: document.getElementById('class-subject').value,
                title: document.getElementById('class-title').value,
                url: document.getElementById('class-video-url').value,
            };
            classScheduleData.push(newClass);
            renderTeacherTimetable();
            showToast("Class uploaded successfully!", "success");
            document.getElementById('upload-class-modal').style.display = 'none';
            e.target.reset();
        });
    }
}
