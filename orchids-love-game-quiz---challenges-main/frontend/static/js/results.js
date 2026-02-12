async function loadResults() {
    try {
        const resp = await fetch('/api/participation/' + PARTICIPATION_ID);
        if (!resp.ok) throw new Error('Not found');
        const participation = await resp.json();
        renderResults(participation);
    } catch (e) {
        console.error('Error loading results:', e);
    }
}

function renderResults(p) {
    const score = p.score || 0;
    const details = p.details || [];
    const challenges = p.challenges || [];

    // Animate score circle
    const circumference = 2 * Math.PI * 54;
    const offset = circumference - (score / 100) * circumference;
    setTimeout(() => {
        document.getElementById('scoreArc').style.strokeDashoffset = offset;
    }, 300);

    // Animate number
    let current = 0;
    const target = score;
    if (target === 0) {
        document.getElementById('scoreValue').textContent = '0';
    } else {
        const timer = setInterval(() => {
            current++;
            document.getElementById('scoreValue').textContent = current;
            if (current >= target) clearInterval(timer);
        }, 20);
    }

    // Score message
    let message = '';
    if (score >= 80) message = "Incroyable ! Vous \u00eates vraiment faits l'un pour l'autre !";
    else if (score >= 60) message = "Belle complicit\u00e9 ! Vous vous connaissez bien !";
    else if (score >= 40) message = "Pas mal ! Il y a encore des choses \u00e0 d\u00e9couvrir !";
    else message = "Il est temps d'apprendre \u00e0 mieux vous conna\u00eetre !";
    document.getElementById('scoreMessage').textContent = message;

    // Comparison
    const compList = document.getElementById('comparisonList');
    compList.innerHTML = details.map(d => `
        <div class="comparison-item">
            <div class="comparison-question">
                ${escapeHtml(d.question)}
                <span class="match-badge ${d.match ? 'match' : 'no-match'}">
                    ${d.match ? '\u2713 Match' : '\u2717 Diff\u00e9rent'}
                </span>
            </div>
            <div class="comparison-answers">
                <div class="comparison-answer author">
                    <label>R\u00e9ponse attendue</label>
                    ${escapeHtml(d.author_answer) || '<em>Non r\u00e9pondu</em>'}
                </div>
                <div class="comparison-answer participant">
                    <label>Ta r\u00e9ponse</label>
                    ${escapeHtml(d.participant_answer) || '<em>Non r\u00e9pondu</em>'}
                </div>
            </div>
        </div>
    `).join('');

    // Challenges
    const challList = document.getElementById('challengesList');
    challList.innerHTML = challenges.map((c, i) => `
        <div class="challenge-card">
            <div class="challenge-number">${i + 1}</div>
            <div class="challenge-text">${escapeHtml(c)}</div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

loadResults();
