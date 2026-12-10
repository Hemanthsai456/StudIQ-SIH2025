import { syllabusData } from '../data/mockData.js';
import { addNewQuestion } from '../services/firestore.js';

export function setupModalListeners() {
    // Student subject syllabus modal
    const studentSubjectModal = document.getElementById('student-subject-modal');
    document.querySelectorAll('#student-view .subject-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const subject = e.currentTarget.dataset.subject;
            studentSubjectModal.style.display = 'block';
            document.getElementById('student-subject-title').innerText = subject;

            const syllabusContent = document.getElementById('student-syllabus-content');
            const selectedGrade = document.getElementById('grade-selector').value;

            if (!selectedGrade) {
                syllabusContent.innerHTML = '<p>Please select your grade from the timetable section to view the syllabus.</p>';
            } else {
                const topics = syllabusData[subject]?.[selectedGrade] || ["Syllabus for this grade is coming soon!"];
                syllabusContent.innerHTML = `<h4>Grade ${selectedGrade} Syllabus</h4><ul>` +
                    topics.map(topic => `<li>${topic}</li>`).join('') + '</ul>';
            }
        });
    });

    // Teacher subject syllabus modal
    const teacherSubjectModal = document.getElementById('teacher-subject-modal');
    document.querySelectorAll('#teacher-view .subject-manage-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const subject = e.currentTarget.dataset.subject;
            teacherSubjectModal.style.display = 'block';
            document.getElementById('teacher-subject-title').innerText = `Manage ${subject}`;

            const syllabusContent = document.getElementById('teacher-syllabus-content');
            const subjectSyllabus = syllabusData[subject];
            let html = '';

            if (subjectSyllabus) {
                for (const grade in subjectSyllabus) {
                    html += `<h4 style="color: var(--royal-blue); margin-top: 1rem;">Grade ${grade}</h4><ul>`;
                    html += subjectSyllabus[grade].map(topic => `<li>${topic}</li>`).join('');
                    html += `</ul>`;
                }
            } else {
                html = '<p>No syllabus defined for this subject yet.</p>';
            }
            syllabusContent.innerHTML = html;
        });
    });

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

            const correctAnswer = `option${correctAnswerIndex}`;

            await addNewQuestion({
                title,
                question,
                subject,
                options,
                correctAnswer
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
