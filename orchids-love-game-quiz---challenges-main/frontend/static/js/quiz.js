let game = null;
let questions = [];
let currentQuestion = 0;
let answers = {};

// Load quiz
async function loadQuiz() {
    try {
        const resp = await fetch('/api/games/code/' + QUIZ_CODE);
        if (!resp.ok) throw new Error('Not found');
        game = await resp.json();
        questions = game.questions || [];

        document.getElementById('quizTitle').textContent =
            `Quiz de ${game.author_name} pour ${game.partner_name}`;
        document.getElementById('quizDesc').textContent =
            `${game.author_name} a préparé ${questions.length} questions pour tester votre complicité !`;
    } catch (e) {
        document.getElementById('quizIntro').style.display = 'none';
        document.getElementById('quizError').style.display = 'block';
    }
}

function startQuiz() {
    const name = document.getElementById('participantName').value.trim();
    if (!name) {
        alert('Entre ton prénom pour commencer !');
        return;
    }
    document.getElementById('quizIntro').style.display = 'none';
    document.getElementById('quizPlay').style.display = 'block';
    renderQuestion();
}

function renderQuestion() {
    if (currentQuestion >= questions.length) {
        document.getElementById('quizPlay').style.display = 'none';
        document.getElementById('quizSubmit').style.display = 'block';
        return;
    }

    const q = questions[currentQuestion];
    document.getElementById('questionCategory').textContent = q.category;
    document.getElementById('questionText').textContent = q.text;
    document.getElementById('answerInput').value = answers[q.id] || '';
    document.getElementById('answerInput').focus();

    // Progress
    const pct = ((currentQuestion + 1) / questions.length) * 100;
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('progressText').textContent =
        `${currentQuestion + 1}/${questions.length}`;

    // Buttons
    document.getElementById('prevBtn').style.display = currentQuestion > 0 ? 'inline-flex' : 'none';
    document.getElementById('nextBtn').textContent =
        currentQuestion === questions.length - 1 ? 'Terminer' : 'Suivant →';
}

function nextQuestion() {
    const q = questions[currentQuestion];
    answers[q.id] = document.getElementById('answerInput').value.trim();
    currentQuestion++;
    renderQuestion();
}

function prevQuestion() {
    const q = questions[currentQuestion];
    answers[q.id] = document.getElementById('answerInput').value.trim();
    currentQuestion--;
    renderQuestion();
}

async function submitQuiz() {
    const name = document.getElementById('participantName').value.trim();

    const resp = await fetch(`/api/games/${game.id}/participate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, answers })
    });

    const result = await resp.json();
    window.location.href = '/results/' + result.id;
}

// Handle Enter key in answer input
document.getElementById('answerInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        nextQuestion();
    }
});

loadQuiz();
