import { syllabusData } from '../data/mockData.js';
import {
    addNewQuestion,
    addStudentRecord,
    getAssignedTopicsMap,
    toggleAssignedTopic
} from '../services/firestore.js';
import { showToast } from '../ui/helpers.js';

export function setupModalListeners() {
    // Student subject syllabus modal (highlights teacher-assigned topics)
    const studentSubjectModal = document.getElementById('student-subject-modal');
    document.querySelectorAll('#student-view .subject-card').forEach(card => {
        card.addEventListener('click', async (e) => {
            const subject = e.currentTarget.dataset.subject;
            studentSubjectModal.style.display = 'block';
            document.getElementById('student-subject-title').innerText = subject;

            const syllabusContent = document.getElementById('student-syllabus-content');
            const selectedGrade = document.getElementById('grade-selector').value;

            if (!selectedGrade) {
                syllabusContent.innerHTML = '<p>Please select your grade from the timetable section to view the syllabus.</p>';
                return;
            }

            const assignedMap = await getAssignedTopicsMap();
            const assignedTopics = assignedMap[`${selectedGrade}_${subject}`] || [];
            const topics = syllabusData[subject]?.[selectedGrade] || [];

            syllabusContent.innerHTML = '';
            const heading = document.createElement('h4');
            heading.textContent = `Grade ${selectedGrade} Syllabus`;
            syllabusContent.appendChild(heading);

            if (topics.length === 0) {
                const p = document.createElement('p');
                p.textContent = 'Syllabus for this grade is coming soon!';
                syllabusContent.appendChild(p);
                return;
            }

            const ul = document.createElement('ul');
            ul.className = 'syllabus-topic-list';
            topics.forEach(topic => {
                const li = document.createElement('li');
                li.textContent = topic;
                if (assignedTopics.includes(topic)) {
                    const badge = document.createElement('span');
                    badge.className = 'assigned-badge';
                    badge.textContent = 'Assigned';
                    li.appendChild(badge);
                }
                ul.appendChild(li);
            });
            syllabusContent.appendChild(ul);
        });
    });

    // Teacher subject syllabus & topic assignment modal
    const teacherSubjectModal = document.getElementById('teacher-subject-modal');
    document.querySelectorAll('#teacher-view .subject-manage-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const subject = e.currentTarget.dataset.subject;
            teacherSubjectModal.style.display = 'block';
            document.getElementById('teacher-subject-title').innerText = `Manage ${subject} Syllabus`;

            const syllabusContent = document.getElementById('teacher-syllabus-content');
            const subjectSyllabus = syllabusData[subject];
            const assignedMap = await getAssignedTopicsMap();
            syllabusContent.innerHTML = '';

            if (!subjectSyllabus) {
                syllabusContent.innerHTML = '<p>No syllabus defined for this subject yet.</p>';
                return;
            }

            for (const grade in subjectSyllabus) {
                const gradeHeading = document.createElement('h4');
                gradeHeading.style.cssText = 'color: var(--royal-gold); margin-top: 1rem; margin-bottom: 0.5rem;';
                gradeHeading.textContent = `Grade ${grade}`;
                syllabusContent.appendChild(gradeHeading);

                const list = document.createElement('div');
                list.className = 'teacher-topic-list';
                const assignedForGrade = assignedMap[`${grade}_${subject}`] || [];

                subjectSyllabus[grade].forEach(topic => {
                    const row = document.createElement('label');
                    row.className = 'teacher-topic-item';

                    const checkbox = document.createElement('input');
                    checkbox.type = 'checkbox';
                    checkbox.checked = assignedForGrade.includes(topic);
                    checkbox.addEventListener('change', async () => {
                        const nowAssigned = await toggleAssignedTopic(grade, subject, topic);
                        showToast(
                            nowAssigned
                                ? `Assigned "${topic}" to Grade ${grade}`
                                : `Unassigned "${topic}" from Grade ${grade}`,
                            'info'
                        );
                    });

                    const span = document.createElement('span');
                    span.textContent = topic;

                    row.appendChild(checkbox);
                    row.appendChild(span);
                    list.appendChild(row);
                });

                syllabusContent.appendChild(list);
            }
        });
    });

    // Add Student Modal
    const addStudentBtn = document.getElementById('add-student-btn');
    const addStudentModal = document.getElementById('add-student-modal');
    const addStudentForm = document.getElementById('add-student-form');

    if (addStudentBtn && addStudentModal) {
        addStudentBtn.addEventListener('click', () => {
            addStudentModal.style.display = 'block';
        });
    }

    if (addStudentForm) {
        addStudentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('new-student-name').value.trim();
            const email = document.getElementById('new-student-email').value.trim();
            const grade = document.getElementById('new-student-grade').value;
            const level = document.getElementById('new-student-level').value;

            if (!username || !email) return;
            await addStudentRecord({ username, email, grade, level });
            addStudentModal.style.display = 'none';
            addStudentForm.reset();
        });
    }

    // Upload class modal
    const uploadClassModal = document.getElementById('upload-class-modal');
    const uploadClassBtn = document.getElementById('upload-class-btn');
    if (uploadClassBtn && uploadClassModal) {
        uploadClassBtn.addEventListener('click', () => {
            uploadClassModal.style.display = 'block';
        });
    }

    // Add question modal
    const addQuestionBtn = document.getElementById('add-question-btn');
    const addQuestionModal = document.getElementById('add-question-modal');
    const addQuestionForm = document.getElementById('add-question-form');

    if (addQuestionBtn && addQuestionModal) {
        addQuestionBtn.addEventListener('click', () => {
            addQuestionModal.style.display = 'block';
        });
    }

    if (addQuestionForm) {
        addQuestionForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const title = document.getElementById('question-title').value;
            const question = document.getElementById('question-text').value;
            const subject = document.getElementById('question-subject').value;
            const optionTexts = document.querySelectorAll('.option-text');
            const correctAnswerIndex = document.querySelector('input[name="correct-answer"]:checked').value;

            const options = Array.from(optionTexts).map((input, index) => ({
                text: input.value,
                id: `option${index}`
            }));

            await addNewQuestion({
                title,
                question,
                subject,
                options,
                correctAnswer: `option${correctAnswerIndex}`
            });
        });
    }

    // Student roster search filter
    const studentSearchBar = document.getElementById('student-search-bar');
    if (studentSearchBar) {
        studentSearchBar.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#teacher-roster-body tr');
            rows.forEach(row => {
                const name = row.cells[0]?.textContent.toLowerCase() || '';
                row.style.display = name.includes(searchTerm) ? 'table-row' : 'none';
            });
        });
    }

    // Generic modal close logic
    document.querySelectorAll('.modal .close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').style.display = 'none';
        });
    });

    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}
