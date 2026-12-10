import { defaultQuestions } from '../data/mockData.js';
import { showToast } from '../ui/helpers.js';
import {
    incrementQuizzesAttempted,
    getQuizQuestionsFromFirestore,
    awardQuizPoints,
    recordQuizOutcome
} from '../services/firestore.js';

let currentQuizQuestions = [];
let currentQuestionIndex = 0;
let correctAnswers = 0;
let wrongAnswers = 0;
let userAnswers = [];

async function startQuiz() {
    const hasUser = await incrementQuizzesAttempted();
    if (!hasUser) return;

    const quizModal = document.getElementById('quiz-modal');
    const quizQuestionArea = document.getElementById('quiz-question-area');
    const quizSummaryArea = document.getElementById('quiz-summary-area');

    let allQuestions = [...defaultQuestions];
    try {
        const firestoreQuestions = await getQuizQuestionsFromFirestore();
        allQuestions = allQuestions.concat(firestoreQuestions);
    } catch {
        // Fallback to default questions when offline/unavailable
    }

    if (allQuestions.length === 0) {
        showToast("No quiz questions available yet.", "error");
        return;
    }

    currentQuizQuestions = [...allQuestions].sort(() => 0.5 - Math.random()).slice(0, 5);
    currentQuestionIndex = 0;
    correctAnswers = 0;
    wrongAnswers = 0;
    userAnswers = [];

    quizQuestionArea.style.display = 'block';
    quizSummaryArea.style.display = 'none';
    document.getElementById('quiz-review-area').innerHTML = '';

    loadQuestion(currentQuestionIndex);
    quizModal.style.display = 'block';
}

function loadQuestion(index) {
    const quizQuestionArea = document.getElementById('quiz-question-area');
    const modalTitle = quizQuestionArea.querySelector('h2');
    const modalQuestion = quizQuestionArea.querySelector('p');
    const modalOptions = quizQuestionArea.querySelector('.options');

    const q = currentQuizQuestions[index];
    modalTitle.textContent = q.title;
    modalQuestion.textContent = q.question;
    modalOptions.innerHTML = '';

    q.options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = option.text;
        button.setAttribute('data-answer', option.id);
        button.addEventListener('click', handleAnswer);
        modalOptions.appendChild(button);
    });
}

function renderQuizReview() {
    const reviewArea = document.getElementById('quiz-review-area');
    reviewArea.innerHTML = '';

    const heading = document.createElement('h3');
    heading.textContent = 'Review Your Answers:';
    reviewArea.appendChild(heading);

    userAnswers.forEach(ans => {
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid var(--royal-purple);';

        const qP = document.createElement('p');
        const qStrong = document.createElement('strong');
        qStrong.textContent = 'Q: ';
        qP.appendChild(qStrong);
        qP.appendChild(document.createTextNode(ans.question));
        wrapper.appendChild(qP);

        const aP = document.createElement('p');
        const aStrong = document.createElement('strong');
        aStrong.textContent = 'Your Answer: ';
        const aSpan = document.createElement('span');
        aSpan.style.color = ans.isCorrect ? 'var(--royal-green)' : 'var(--royal-red)';
        aSpan.textContent = `${ans.selected} ${ans.isCorrect ? '✔' : '✖'}`;
        aP.appendChild(aStrong);
        aP.appendChild(aSpan);
        wrapper.appendChild(aP);

        if (!ans.isCorrect) {
            const cP = document.createElement('p');
            const cStrong = document.createElement('strong');
            cStrong.textContent = 'Correct Answer: ';
            cP.appendChild(cStrong);
            cP.appendChild(document.createTextNode(ans.correct));
            wrapper.appendChild(cP);
        }

        reviewArea.appendChild(wrapper);
    });
}

async function handleAnswer(event) {
    const quizModal = document.getElementById('quiz-modal');
    const quizQuestionArea = document.getElementById('quiz-question-area');
    const quizSummaryArea = document.getElementById('quiz-summary-area');
    const modalOptions = quizQuestionArea.querySelector('.options');

    const selectedAnswerId = event.target.getAttribute('data-answer');
    const selectedAnswerText = event.target.textContent;
    const currentQuestion = currentQuizQuestions[currentQuestionIndex];
    const isCorrect = selectedAnswerId === currentQuestion.correctAnswer;

    userAnswers.push({
        question: currentQuestion.question,
        selected: selectedAnswerText,
        correct: currentQuestion.options.find(opt => opt.id === currentQuestion.correctAnswer)?.text || '',
        isCorrect
    });

    modalOptions.querySelectorAll('.option-btn').forEach(btn => {
        btn.disabled = true;
    });

    if (isCorrect) {
        correctAnswers++;
        showToast('Correct! 👑 You earned 100 Royal Coins and 20 XP!', 'success');
        await awardQuizPoints(20, 100);
    } else {
        wrongAnswers++;
        showToast('Not quite! Keep trying!', 'error');
    }

    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < currentQuizQuestions.length) {
            loadQuestion(currentQuestionIndex);
        } else {
            document.getElementById('correct-score').textContent = correctAnswers;
            document.getElementById('wrong-score').textContent = wrongAnswers;
            renderQuizReview();
            recordQuizOutcome(correctAnswers, currentQuizQuestions.length);

            quizQuestionArea.style.display = 'none';
            quizSummaryArea.style.display = 'block';

            showToast(`Quiz finished! You got ${correctAnswers} correct.`, 'info');

            setTimeout(() => {
                quizModal.style.display = 'none';
            }, 8000);
        }
    }, 1500);
}

export function setupQuizListeners() {
    const playGameBtn = document.getElementById('play-game-btn');
    if (playGameBtn) {
        playGameBtn.addEventListener('click', startQuiz);
    }
}
