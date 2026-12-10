import { matchPairsBank, scrambleWordsBank, trueFalseBank } from '../data/arcadeData.js';
import { awardGameCompletion, getAssignedTopicsMap } from '../services/firestore.js';
import { showToast, celebrate } from '../ui/helpers.js';

let activeTimerId = null;

function clearActiveTimer() {
    if (activeTimerId) {
        clearInterval(activeTimerId);
        activeTimerId = null;
    }
}

function shuffle(arr) {
    return [...arr].sort(() => 0.5 - Math.random());
}

async function getAssignedKeywordsForGrade() {
    const grade = document.getElementById('grade-selector')?.value;
    if (!grade) return [];
    const map = await getAssignedTopicsMap();
    const keywords = [];
    Object.entries(map).forEach(([key, topics]) => {
        if (key.startsWith(`${grade}_`) && Array.isArray(topics)) {
            topics.forEach(t => keywords.push(t.toLowerCase()));
        }
    });
    return keywords;
}

function prioritizeByAssigned(bank, assignedKeywords) {
    if (!assignedKeywords.length) return shuffle(bank);
    const prioritized = [];
    const others = [];
    bank.forEach(item => {
        const topic = (item.topic || '').toLowerCase();
        const matches = assignedKeywords.some(kw => kw.includes(topic) || topic.includes(kw));
        (matches ? prioritized : others).push(item);
    });
    return [...shuffle(prioritized), ...shuffle(others)];
}

export async function renderAssignedTopicsBar() {
    const bar = document.getElementById('student-assigned-topics');
    if (!bar) return;
    bar.innerHTML = '';

    const grade = document.getElementById('grade-selector')?.value;
    if (!grade) {
        const span = document.createElement('span');
        span.className = 'assigned-topic-empty';
        span.textContent = 'Select your grade in the timetable to see teacher-assigned topics.';
        bar.appendChild(span);
        return;
    }

    const map = await getAssignedTopicsMap();
    const pills = [];
    Object.entries(map).forEach(([key, topics]) => {
        if (key.startsWith(`${grade}_`) && Array.isArray(topics) && topics.length > 0) {
            const subject = key.split('_')[1];
            topics.forEach(topic => pills.push({ subject, topic }));
        }
    });

    if (pills.length === 0) {
        const span = document.createElement('span');
        span.className = 'assigned-topic-empty';
        span.textContent = `No specific topics assigned for Grade ${grade} yet — all arcade topics are unlocked!`;
        bar.appendChild(span);
        return;
    }

    pills.forEach(({ subject, topic }) => {
        const pill = document.createElement('span');
        pill.className = 'assigned-topic-pill';
        pill.textContent = `${subject}: ${topic}`;
        bar.appendChild(pill);
    });
}

function showArcadeSummary(body, title, correct, total, xpEarned, coinsEarned, gameKey) {
    clearActiveTimer();
    body.innerHTML = '';

    const h3 = document.createElement('h3');
    h3.style.color = 'var(--royal-gold)';
    h3.textContent = title;

    const scoreP = document.createElement('p');
    scoreP.textContent = `Score: ${correct} / ${total}`;

    const rewardP = document.createElement('p');
    rewardP.style.cssText = 'color: var(--royal-gold); font-weight: 700;';
    rewardP.textContent = `Reward: +${xpEarned} XP & +${coinsEarned} Royal Coins`;

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'btn';
    replayBtn.textContent = 'Play Again';
    replayBtn.addEventListener('click', () => launchArcadeGame(gameKey));

    body.appendChild(h3);
    body.appendChild(scoreP);
    body.appendChild(rewardP);
    body.appendChild(replayBtn);

    awardGameCompletion(xpEarned, coinsEarned);
    if (correct > 0) celebrate();
}

// 1. Topic Match Blitz
async function startMatchGame(body) {
    const keywords = await getAssignedKeywordsForGrade();
    const rounds = prioritizeByAssigned(matchPairsBank, keywords).slice(0, 4);
    let selectedTerm = null;
    let matchedCount = 0;
    let mistakes = 0;

    body.innerHTML = '';
    const info = document.createElement('p');
    info.textContent = 'Click a concept on the left, then click its matching description on the right!';
    body.appendChild(info);

    const status = document.createElement('div');
    status.className = 'arcade-status';
    status.textContent = `Matched: 0 / ${rounds.length}`;
    body.appendChild(status);

    const grid = document.createElement('div');
    grid.className = 'match-grid';

    const leftCol = document.createElement('div');
    leftCol.className = 'match-col';
    const rightCol = document.createElement('div');
    rightCol.className = 'match-col';

    const shuffledTerms = shuffle(rounds);
    const shuffledDefs = shuffle(rounds);

    shuffledTerms.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn match-btn';
        btn.textContent = `${item.term} (${item.subject})`;
        btn.dataset.term = item.term;
        btn.addEventListener('click', () => {
            if (btn.disabled) return;
            leftCol.querySelectorAll('.match-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedTerm = item.term;
        });
        leftCol.appendChild(btn);
    });

    shuffledDefs.forEach(item => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn match-btn';
        btn.textContent = item.match;
        btn.dataset.term = item.term;
        btn.addEventListener('click', () => {
            if (btn.disabled || !selectedTerm) return;
            if (selectedTerm === item.term) {
                const termBtn = leftCol.querySelector(`[data-term="${CSS.escape(selectedTerm)}"]`);
                if (termBtn) {
                    termBtn.disabled = true;
                    termBtn.classList.remove('selected');
                    termBtn.classList.add('matched');
                }
                btn.disabled = true;
                btn.classList.add('matched');
                selectedTerm = null;
                matchedCount++;
                status.textContent = `Matched: ${matchedCount} / ${rounds.length}`;
                showToast('Great match! +15 XP', 'success');

                if (matchedCount === rounds.length) {
                    const xp = Math.max(20, matchedCount * 15 - mistakes * 5);
                    const coins = Math.max(25, matchedCount * 20);
                    showArcadeSummary(body, 'Topic Match Complete!', matchedCount, rounds.length, xp, coins, 'match');
                }
            } else {
                mistakes++;
                showToast('Not a match — try again!', 'error');
            }
        });
        rightCol.appendChild(btn);
    });

    grid.appendChild(leftCol);
    grid.appendChild(rightCol);
    body.appendChild(grid);
}

// 2. Word Scramble Quest
function scrambleWord(word) {
    const chars = word.split('');
    for (let i = chars.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    const result = chars.join('');
    return result === word ? chars.reverse().join('') : result;
}

async function startScrambleGame(body) {
    const keywords = await getAssignedKeywordsForGrade();
    const rounds = prioritizeByAssigned(scrambleWordsBank, keywords).slice(0, 4);
    let idx = 0;
    let score = 0;

    const renderRound = () => {
        const item = rounds[idx];
        body.innerHTML = '';

        const progress = document.createElement('div');
        progress.className = 'arcade-status';
        progress.textContent = `Word ${idx + 1} of ${rounds.length} • ${item.subject} (${item.topic})`;

        const scrambled = document.createElement('div');
        scrambled.className = 'scramble-word';
        scrambled.textContent = scrambleWord(item.word);

        const hint = document.createElement('p');
        hint.style.color = 'var(--text-muted)';
        hint.textContent = `Hint: ${item.hint}`;

        const form = document.createElement('form');
        form.className = 'scramble-form';

        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Type the unscrambled word...';
        input.required = true;
        input.autocomplete = 'off';

        const submitBtn = document.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.className = 'btn';
        submitBtn.textContent = 'Check Answer';

        form.appendChild(input);
        form.appendChild(submitBtn);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const guess = input.value.trim().toUpperCase();
            if (guess === item.word) {
                score++;
                showToast(`Correct! It's ${item.word}!`, 'success');
            } else {
                showToast(`The word was ${item.word}.`, 'error');
            }

            idx++;
            if (idx < rounds.length) {
                renderRound();
            } else {
                const xp = score * 20 + 10;
                const coins = score * 25 + 10;
                showArcadeSummary(body, 'Word Scramble Complete!', score, rounds.length, xp, coins, 'scramble');
            }
        });

        body.appendChild(progress);
        body.appendChild(scrambled);
        body.appendChild(hint);
        body.appendChild(form);
        input.focus();
    };

    renderRound();
}

// 3. Speed True/False Duel
async function startTrueFalseGame(body) {
    const keywords = await getAssignedKeywordsForGrade();
    const rounds = prioritizeByAssigned(trueFalseBank, keywords).slice(0, 5);
    let idx = 0;
    let score = 0;

    const renderRound = () => {
        clearActiveTimer();
        const item = rounds[idx];
        let timeLeft = 15;
        body.innerHTML = '';

        const header = document.createElement('div');
        header.className = 'arcade-status';
        header.textContent = `Round ${idx + 1} / ${rounds.length} • ${item.subject} • ${timeLeft}s`;

        const statement = document.createElement('p');
        statement.className = 'tf-statement';
        statement.textContent = item.statement;

        const btnRow = document.createElement('div');
        btnRow.className = 'tf-buttons';

        const advance = (chosen) => {
            clearActiveTimer();
            if (chosen === item.answer) {
                score++;
                showToast('Correct! +15 XP', 'success');
            } else if (chosen === null) {
                showToast("Time's up!", 'error');
            } else {
                showToast('Incorrect!', 'error');
            }

            idx++;
            if (idx < rounds.length) {
                renderRound();
            } else {
                const xp = score * 15 + 10;
                const coins = score * 20 + 10;
                showArcadeSummary(body, 'Speed Duel Complete!', score, rounds.length, xp, coins, 'truefalse');
            }
        };

        const trueBtn = document.createElement('button');
        trueBtn.type = 'button';
        trueBtn.className = 'btn tf-btn-true';
        trueBtn.textContent = 'True';
        trueBtn.addEventListener('click', () => advance(true));

        const falseBtn = document.createElement('button');
        falseBtn.type = 'button';
        falseBtn.className = 'btn tf-btn-false';
        falseBtn.textContent = 'False';
        falseBtn.addEventListener('click', () => advance(false));

        btnRow.appendChild(trueBtn);
        btnRow.appendChild(falseBtn);

        body.appendChild(header);
        body.appendChild(statement);
        body.appendChild(btnRow);

        activeTimerId = setInterval(() => {
            timeLeft--;
            header.textContent = `Round ${idx + 1} / ${rounds.length} • ${item.subject} • ${timeLeft}s`;
            if (timeLeft <= 0) {
                advance(null);
            }
        }, 1000);
    };

    renderRound();
}

export function launchArcadeGame(gameKey) {
    const modal = document.getElementById('arcade-modal');
    const titleEl = document.getElementById('arcade-modal-title');
    const bodyEl = document.getElementById('arcade-modal-body');
    if (!modal || !titleEl || !bodyEl) return;

    clearActiveTimer();
    modal.style.display = 'block';

    if (gameKey === 'match') {
        titleEl.textContent = 'Topic Match Blitz';
        startMatchGame(bodyEl);
    } else if (gameKey === 'scramble') {
        titleEl.textContent = 'Word Scramble Quest';
        startScrambleGame(bodyEl);
    } else if (gameKey === 'truefalse') {
        titleEl.textContent = 'Speed True/False Duel';
        startTrueFalseGame(bodyEl);
    }
}

export function setupArcadeListeners() {
    document.querySelectorAll('[data-game]').forEach(btn => {
        btn.addEventListener('click', () => {
            launchArcadeGame(btn.dataset.game);
        });
    });

    const gradeSelector = document.getElementById('grade-selector');
    if (gradeSelector) {
        gradeSelector.addEventListener('change', () => {
            renderAssignedTopicsBar();
        });
    }

    const arcadeModal = document.getElementById('arcade-modal');
    if (arcadeModal) {
        const closeBtn = arcadeModal.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', clearActiveTimer);
        }
        window.addEventListener('click', (e) => {
            if (e.target === arcadeModal) clearActiveTimer();
        });
    }

    renderAssignedTopicsBar();
}
