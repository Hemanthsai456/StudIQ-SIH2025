import { defaultQuestions } from '../data/mockData.js';
import { showToast } from '../ui/helpers.js';
import {
    incrementQuizzesAttempted,
    getQuizQuestionsFromFirestore,
    awardQuizPoints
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
    } catch (error) {
        console.error("Could not fetch Firestore questions, using default questions only.", error);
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
        correct: currentQuestion.options.find(opt => opt.id === currentQuestion.correctAnswer).text,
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

            const reviewArea = document.getElementById('quiz-review-area');
            reviewArea.innerHTML = '<h3>Review Your Answers:</h3>';
            userAnswers.forEach(ans => {
                reviewArea.innerHTML += `
                    <div style="margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid var(--royal-purple);">
                        <p><strong>Q:</strong> ${ans.question}</p>
                        <p><strong>Your Answer:</strong> <span style="color: ${ans.isCorrect ? 'var(--royal-green)' : 'var(--royal-red)'};">${ans.selected} ${ans.isCorrect ? '✔' : '✖'}</span></p>
                        ${!ans.isCorrect ? `<p><strong>Correct Answer:</strong> ${ans.correct}</p>` : ''}
                    </div>
                `;
            });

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
