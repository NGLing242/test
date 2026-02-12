let gameData = null;
let defaultQuestions = [];
let customQuestions = [];

// Load default questions preview (without creating a game)
function loadDefaultQuestions() {
    defaultQuestions = [
        { text: "O\u00f9 \u00e9tait votre premier baiser ?", category: "romantic", type: "open" },
        { text: "Quel a \u00e9t\u00e9 votre premier fou rire ensemble ?", category: "fun", type: "open" },
        { text: "Quel est votre souvenir le plus marquant ensemble ?", category: "emotional", type: "open" },
        { text: "\u00c0 quel moment l'amour est devenu \u00e9vident pour toi ?", category: "emotional", type: "open" },
        { text: "Quelle est la chanson qui vous repr\u00e9sente le mieux ?", category: "fun", type: "open" },
        { text: "Quel plat cuisine ton/ta partenaire le mieux ?", category: "fun", type: "open" },
        { text: "Quelle est la plus grande peur de ton/ta partenaire ?", category: "emotional", type: "open" },
        { text: "Quel est le r\u00eave de voyage de ton/ta partenaire ?", category: "romantic", type: "open" },
        { text: "Quelle est la qualit\u00e9 que tu pr\u00e9f\u00e8res chez ton/ta partenaire ?", category: "emotional", type: "open" },
        { text: "Quel est votre film ou s\u00e9rie pr\u00e9f\u00e9r\u00e9(e) \u00e0 regarder ensemble ?", category: "fun", type: "open" },
        { text: "Quel surnom donnes-tu \u00e0 ton/ta partenaire ?", category: "romantic", type: "open" },
        { text: "Quel est le talent cach\u00e9 de ton/ta partenaire ?", category: "fun", type: "open" }
    ];
    renderDefaultQuestions();
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderDefaultQuestions() {
    const container = document.getElementById('defaultQuestions');
    container.innerHTML = '<h3 style="margin-bottom:16px">Questions pr\u00e9d\u00e9finies</h3>';
    defaultQuestions.forEach((q, i) => {
        container.innerHTML += `
            <div class="question-item">
                <div class="q-number">${i + 1}</div>
                <div class="q-text">${escapeHtml(q.text)}</div>
                <div class="q-category">${escapeHtml(q.category)}</div>
            </div>
        `;
    });
}

function addCustomQuestion() {
    const container = document.getElementById('customQuestions');
    const idx = customQuestions.length;
    customQuestions.push({ text: '', category: 'custom' });

    const div = document.createElement('div');
    div.className = 'custom-question-input';
    div.innerHTML = `
        <input type="text" class="input" placeholder="Votre question..." onchange="customQuestions[${idx}].text=this.value">
        <button class="btn btn-ghost q-remove" onclick="this.parentElement.remove(); customQuestions[${idx}]=null">\u00d7</button>
    `;
    container.appendChild(div);
}

function goToStep2() {
    const author = document.getElementById('authorName').value.trim();
    const partner = document.getElementById('partnerName').value.trim();
    if (!author || !partner) {
        alert('Veuillez remplir les deux pr\u00e9noms');
        return;
    }
    showStep('step2');
}

function showStep(stepId) {
    document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    document.getElementById(stepId).classList.add('active');
    window.scrollTo(0, 0);
}

async function createQuiz() {
    const authorName = document.getElementById('authorName').value.trim();
    const partnerName = document.getElementById('partnerName').value.trim();
    const validCustom = customQuestions.filter(q => q && q.text && q.text.trim());

    const resp = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            author_name: authorName,
            partner_name: partnerName,
            questions: validCustom
        })
    });

    gameData = await resp.json();
    renderAuthorAnswers();
    showStep('step3');
}

async function autoGenerate() {
    const authorName = document.getElementById('authorName').value.trim() || 'Anonyme';
    const partnerName = document.getElementById('partnerName').value.trim() || 'Mon amour';

    const resp = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author_name: authorName, partner_name: partnerName })
    });

    gameData = await resp.json();
    renderAuthorAnswers();
    showStep('step3');
}

async function generateMore() {
    if (!gameData) {
        await createQuiz();
        return;
    }
    const resp = await fetch(`/api/games/${gameData.id}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: 3 })
    });
    const data = await resp.json();
    gameData = data.game;
    defaultQuestions = gameData.questions;
    renderDefaultQuestions();
}

async function improveAll() {
    if (!gameData) return;
    const resp = await fetch(`/api/games/${gameData.id}/improve`, { method: 'POST' });
    gameData = await resp.json();
    defaultQuestions = gameData.questions;
    renderDefaultQuestions();
}

function renderAuthorAnswers() {
    const container = document.getElementById('authorAnswers');
    container.innerHTML = '';
    const questions = gameData.questions || [];
    questions.forEach((q, i) => {
        const div = document.createElement('div');
        div.className = 'answer-item';
        div.innerHTML = `
            <div class="q-label"><span class="q-num">${i + 1}.</span>${escapeHtml(q.text)}</div>
            <textarea class="input textarea" id="answer_${q.id}" placeholder="Votre r\u00e9ponse..." rows="2"></textarea>
        `;
        container.appendChild(div);
    });
}

async function saveAnswersAndShare() {
    const answers = {};
    gameData.questions.forEach(q => {
        const el = document.getElementById('answer_' + q.id);
        if (el) answers[q.id] = el.value.trim();
    });

    await fetch(`/api/games/${gameData.id}/answers`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
    });

    document.getElementById('shareCode').textContent = gameData.share_code;
    const link = window.location.origin + '/quiz/' + gameData.share_code;
    document.getElementById('shareLink').value = link;
    document.getElementById('dashboardLink').href = '/dashboard/' + gameData.id;
    document.getElementById('shareSection').style.display = 'block';
    document.getElementById('shareSection').scrollIntoView({ behavior: 'smooth' });
}

function copyCode() {
    navigator.clipboard.writeText(gameData.share_code);
}

function copyLink() {
    const input = document.getElementById('shareLink');
    navigator.clipboard.writeText(input.value);
}

loadDefaultQuestions();
