import { syllabusData } from '../data/mockData.js';
import { showToast, sanitizeUrl } from '../ui/helpers.js';
import {
    getScheduleClasses,
    addScheduleClass,
    deleteScheduleClass,
    showConfirmDialog
} from '../services/firestore.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export function populateSelectors() {
    const studentGradeSelector = document.getElementById('grade-selector');
    const teacherGradeSelector = document.getElementById('class-grade');
    const studentModalGrade = document.getElementById('new-student-grade');
    const studentSubjectSelector = document.getElementById('subject-selector');

    if (studentGradeSelector) studentGradeSelector.innerHTML = '<option value="">Select Your Grade</option>';
    if (teacherGradeSelector) teacherGradeSelector.innerHTML = '';
    if (studentModalGrade) studentModalGrade.innerHTML = '';
    if (studentSubjectSelector) studentSubjectSelector.innerHTML = '<option value="All">All Subjects</option>';

    for (let i = 1; i <= 12; i++) {
        const option = `<option value="${i}">Grade ${i}</option>`;
        if (studentGradeSelector) studentGradeSelector.innerHTML += option;
        if (teacherGradeSelector) teacherGradeSelector.innerHTML += option;
        if (studentModalGrade) studentModalGrade.innerHTML += option;
    }

    if (studentSubjectSelector) {
        Object.keys(syllabusData).forEach(subject => {
            studentSubjectSelector.innerHTML += `<option value="${subject}">${subject}</option>`;
        });
    }
}

export async function renderStudentTimetable(grade, subject = 'All', onClassWatch = null) {
    const container = document.getElementById('student-timetable');
    if (!container) return;
    container.innerHTML = '';

    const allClasses = await getScheduleClasses();
    let filteredClasses = allClasses.filter(c => c.grade == grade);
    if (subject !== 'All') {
        filteredClasses = filteredClasses.filter(c => c.subject === subject);
    }

    if (filteredClasses.length === 0 && grade) {
        const p = document.createElement('p');
        p.textContent = `No ${subject === 'All' ? '' : subject + ' '}classes scheduled for this grade yet. Check back later!`;
        container.appendChild(p);
        return;
    } else if (!grade) {
        const p = document.createElement('p');
        p.textContent = 'Please select your grade to see the class schedule.';
        container.appendChild(p);
        return;
    }

    DAYS.forEach(day => {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'timetable-day';

        const h4 = document.createElement('h4');
        h4.textContent = day;
        dayDiv.appendChild(h4);

        const classesForDay = filteredClasses.filter(c => c.day === day);
        if (classesForDay.length > 0) {
            classesForDay.forEach(c => {
                const classDiv = document.createElement('div');
                classDiv.className = 'timetable-class';

                const link = document.createElement('a');
                link.href = '#';
                link.dataset.classId = String(c.id);
                link.dataset.url = sanitizeUrl(c.url) || '';

                const strong = document.createElement('strong');
                strong.textContent = `${c.subject}:`;
                link.appendChild(strong);
                link.appendChild(document.createElement('br'));
                link.appendChild(document.createTextNode(c.title));

                if (onClassWatch) {
                    link.addEventListener('click', onClassWatch);
                }

                classDiv.appendChild(link);
                dayDiv.appendChild(classDiv);
            });
        } else {
            const p = document.createElement('p');
            p.style.cssText = 'font-size: 0.9rem; color: var(--text-muted);';
            p.textContent = 'No classes today.';
            dayDiv.appendChild(p);
        }

        container.appendChild(dayDiv);
    });
}

export async function renderTeacherTimetable() {
    const container = document.getElementById('teacher-timetable');
    if (!container) return;
    container.innerHTML = '';

    const allClasses = await getScheduleClasses();
    const totalClassesEl = document.getElementById('total-classes-stat');
    if (totalClassesEl) totalClassesEl.textContent = allClasses.length;

    DAYS.forEach(day => {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'timetable-day';

        const h4 = document.createElement('h4');
        h4.textContent = day;
        dayDiv.appendChild(h4);

        const classesForDay = allClasses
            .filter(c => c.day === day)
            .sort((a, b) => Number(a.grade) - Number(b.grade));

        if (classesForDay.length > 0) {
            classesForDay.forEach(c => {
                const classDiv = document.createElement('div');
                classDiv.className = 'timetable-class timetable-class-teacher';

                const infoDiv = document.createElement('div');
                const strong = document.createElement('strong');
                strong.textContent = `Grade ${c.grade} ${c.subject}:`;
                infoDiv.appendChild(strong);
                infoDiv.appendChild(document.createElement('br'));

                const safeUrl = sanitizeUrl(c.url);
                if (safeUrl) {
                    const link = document.createElement('a');
                    link.href = safeUrl;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.textContent = c.title;
                    infoDiv.appendChild(link);
                } else {
                    infoDiv.appendChild(document.createTextNode(c.title));
                }

                const delBtn = document.createElement('button');
                delBtn.type = 'button';
                delBtn.className = 'btn-icon-delete';
                delBtn.title = 'Remove Class';
                delBtn.innerHTML = '<i class="fas fa-times"></i>';
                delBtn.addEventListener('click', () => {
                    showConfirmDialog(
                        'Remove Class?',
                        `Remove "${c.title}" from the schedule?`,
                        async () => {
                            await deleteScheduleClass(c.id);
                            showToast('Class removed from schedule.', 'success');
                            renderTeacherTimetable();
                        }
                    );
                });

                classDiv.appendChild(infoDiv);
                classDiv.appendChild(delBtn);
                dayDiv.appendChild(classDiv);
            });
        } else {
            const p = document.createElement('p');
            p.style.cssText = 'font-size: 0.9rem; color: var(--text-muted);';
            p.textContent = 'No classes today.';
            dayDiv.appendChild(p);
        }

        container.appendChild(dayDiv);
    });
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
        uploadClassForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rawUrl = document.getElementById('class-video-url').value.trim();
            const safeUrl = sanitizeUrl(rawUrl);
            if (!safeUrl) {
                showToast("Please enter a valid http(s) video URL.", "error");
                return;
            }

            await addScheduleClass({
                grade: Number(document.getElementById('class-grade').value),
                day: document.getElementById('class-day').value,
                subject: document.getElementById('class-subject').value,
                title: document.getElementById('class-title').value.trim(),
                url: safeUrl,
            });
            await renderTeacherTimetable();
            showToast("Class uploaded successfully!", "success");
            document.getElementById('upload-class-modal').style.display = 'none';
            e.target.reset();
        });
    }
}
