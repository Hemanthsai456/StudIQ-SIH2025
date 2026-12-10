import { classScheduleData, syllabusData } from '../data/mockData.js';
import { showToast, sanitizeUrl } from '../ui/helpers.js';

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
    container.innerHTML = '';

    let filteredClasses = classScheduleData.filter(c => c.grade == grade);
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

export function renderTeacherTimetable() {
    const container = document.getElementById('teacher-timetable');
    container.innerHTML = '';

    const totalClassesEl = document.getElementById('total-classes-stat');
    if (totalClassesEl) totalClassesEl.textContent = classScheduleData.length;

    DAYS.forEach(day => {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'timetable-day';

        const h4 = document.createElement('h4');
        h4.textContent = day;
        dayDiv.appendChild(h4);

        const classesForDay = classScheduleData
            .filter(c => c.day === day)
            .sort((a, b) => a.grade - b.grade);

        if (classesForDay.length > 0) {
            classesForDay.forEach(c => {
                const classDiv = document.createElement('div');
                classDiv.className = 'timetable-class';

                const strong = document.createElement('strong');
                strong.textContent = `Grade ${c.grade} ${c.subject}:`;
                classDiv.appendChild(strong);
                classDiv.appendChild(document.createElement('br'));

                const safeUrl = sanitizeUrl(c.url);
                if (safeUrl) {
                    const link = document.createElement('a');
                    link.href = safeUrl;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.textContent = c.title;
                    classDiv.appendChild(link);
                } else {
                    classDiv.appendChild(document.createTextNode(c.title));
                }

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
        uploadClassForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const rawUrl = document.getElementById('class-video-url').value.trim();
            const safeUrl = sanitizeUrl(rawUrl);
            if (!safeUrl) {
                showToast("Please enter a valid http(s) video URL.", "error");
                return;
            }

            const newClass = {
                id: classScheduleData.length + 1,
                grade: document.getElementById('class-grade').value,
                day: document.getElementById('class-day').value,
                subject: document.getElementById('class-subject').value,
                title: document.getElementById('class-title').value.trim(),
                url: safeUrl,
            };
            classScheduleData.push(newClass);
            renderTeacherTimetable();
            showToast("Class uploaded successfully!", "success");
            document.getElementById('upload-class-modal').style.display = 'none';
            e.target.reset();
        });
    }
}
