async function loadDashboard() {
    try {
        const resp = await fetch('/api/games/' + GAME_ID + '/results');
        const data = await resp.json();
        const game = data.game;
        const parts = data.participations;

        document.getElementById('dashCode').textContent = game.share_code;
        document.getElementById('totalParticipants').textContent = data.total_participants;
        document.getElementById('avgScore').textContent = data.average_score + '%';
        document.getElementById('totalQuestions').textContent = (game.questions || []).length;

        // Participants
        const list = document.getElementById('participantsList');
        if (parts.length > 0) {
            list.innerHTML = parts.map(p => `
                <div class="participant-card">
                    <div class="participant-info">
                        <div class="participant-avatar">${(p.participant_name || 'A')[0].toUpperCase()}</div>
                        <div>
                            <div class="participant-name">${p.participant_name}</div>
                            <div class="participant-date">${new Date(p.created_at).toLocaleDateString('fr-FR')}</div>
                        </div>
                    </div>
                    <div class="participant-score">${p.score}%</div>
                </div>
            `).join('');
        }

        // Questions
        const qList = document.getElementById('questionsList');
        qList.innerHTML = (game.questions || []).map((q, i) => `
            <div class="question-item">
                <div class="q-number">${i + 1}</div>
                <div class="q-text">${q.text}</div>
                <div class="q-category">${q.category}</div>
            </div>
        `).join('');
    } catch (e) {
        console.error('Error loading dashboard:', e);
    }
}

function copyCode() {
    const code = document.getElementById('dashCode').textContent;
    navigator.clipboard.writeText(code);
}

loadDashboard();
