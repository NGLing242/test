// ── Confession page interactive logic ──────────────────────────

let currentSection = 0;
let rejectCount = 0;
let responded = false;

// Section navigation
function nextSection() {
    const sections = document.querySelectorAll('.confession-section');
    if (currentSection >= sections.length - 1) return;

    sections[currentSection].classList.remove('active');
    currentSection++;
    sections[currentSection].classList.add('active');

    // Activate background image if present
    if (HAS_IMAGES) {
        const bgLayers = document.querySelectorAll('.bg-image-layer');
        bgLayers.forEach(l => l.classList.remove('active'));
        const idx = Math.min(currentSection - 1, bgLayers.length - 1);
        if (idx >= 0 && bgLayers[idx]) bgLayers[idx].classList.add('active');
    }

    // Trigger typewriter
    const tw = sections[currentSection].querySelector('.typewriter');
    if (tw && !tw.dataset.typed) {
        typewrite(tw);
    }
}

// Typewriter effect
function typewrite(el) {
    const text = el.dataset.text;
    el.dataset.typed = '1';
    el.textContent = '';
    const cursor = document.createElement('span');
    cursor.className = 'typewriter-cursor';
    el.appendChild(cursor);

    let i = 0;
    const speed = 35;

    function type() {
        if (i < text.length) {
            el.insertBefore(document.createTextNode(text[i]), cursor);
            i++;
            setTimeout(type, speed);
        } else {
            setTimeout(() => cursor.remove(), 1500);
        }
    }
    setTimeout(type, 400);
}

// Accept confession
async function acceptConfession() {
    if (responded) return;
    responded = true;

    try {
        await fetch(`/api/confessions/${CONFESSION_ID}/respond`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accepted: true, reject_clicks: rejectCount })
        });
    } catch(e) {}

    showResponse(true);
}

// Reject confession — multi-step
async function rejectConfession() {
    if (responded) return;

    if (rejectCount < REJECT_RESPONSES.length - 1) {
        const resp = REJECT_RESPONSES[rejectCount];
        const msgEl = document.getElementById('rejectMessage');
        msgEl.classList.remove('visible');

        setTimeout(() => {
            msgEl.textContent = resp.message;
            msgEl.classList.add('visible');
        }, 100);

        rejectCount++;

        // Shrink reject button progressively
        const rejectBtn = document.getElementById('rejectBtn');
        const scale = Math.max(0.75, 1 - rejectCount * 0.05);
        rejectBtn.style.transform = `scale(${scale})`;
        rejectBtn.style.opacity = Math.max(0.5, 1 - rejectCount * 0.1);

        // Change text at step 4
        if (rejectCount === 3) {
            document.getElementById('rejectText').textContent = 'Je suis sûr(e)…';
        }
        if (rejectCount === 4) {
            document.getElementById('rejectText').textContent = 'Confirmer le refus';
        }
    } else {
        // Final rejection
        responded = true;
        try {
            await fetch(`/api/confessions/${CONFESSION_ID}/respond`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ accepted: false, reject_clicks: rejectCount })
            });
        } catch(e) {}

        const msgEl = document.getElementById('rejectMessage');
        msgEl.textContent = REJECT_RESPONSES[REJECT_RESPONSES.length - 1].message;
        msgEl.classList.add('visible');

        showResponse(false);
    }
}

function showResponse(accepted) {
    const btns = document.getElementById('responseButtons');
    const sent = document.getElementById('responseSent');
    const rejectMsg = document.getElementById('rejectMessage');

    btns.style.display = 'none';
    rejectMsg.style.display = 'none';
    sent.style.display = 'block';

    if (accepted) {
        sent.querySelector('.response-icon').textContent = '💚';
        sent.querySelector('.response-text').textContent = 'Merci pour ta réponse ! Ce message va illuminer la journée de quelqu\'un. ✨';
        // Celebration particles
        launchCelebration();
    } else {
        sent.querySelector('.response-icon').textContent = '🤍';
        sent.querySelector('.response-text').textContent = 'Ta réponse a été transmise avec respect. Merci d\'avoir pris le temps de lire.';
    }
}

function launchCelebration() {
    const container = document.getElementById('confessionPage');
    const emojis = ['💚', '✨', '💕', '🎉', '💗', '🌟', '💖'];

    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const span = document.createElement('span');
            span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            span.style.cssText = `
                position: fixed;
                font-size: ${Math.random() * 24 + 16}px;
                left: ${Math.random() * 100}%;
                top: 100%;
                z-index: 100;
                pointer-events: none;
                animation: celebFloat ${Math.random() * 2 + 2}s ease-out forwards;
            `;
            container.appendChild(span);
            setTimeout(() => span.remove(), 4000);
        }, i * 80);
    }
}

// Add celebration animation
const style = document.createElement('style');
style.textContent = `
    @keyframes celebFloat {
        0% { transform: translateY(0) rotate(0deg); opacity: 1; }
        100% { transform: translateY(-100vh) rotate(${Math.random() > 0.5 ? '' : '-'}360deg); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Parallax effect on scroll (for image sections)
if (HAS_IMAGES) {
    document.addEventListener('mousemove', (e) => {
        const parallaxImgs = document.querySelectorAll('.parallax-img');
        const x = (e.clientX / window.innerWidth - 0.5) * 10;
        const y = (e.clientY / window.innerHeight - 0.5) * 10;
        parallaxImgs.forEach(img => {
            img.style.transform = `translate(${x}px, ${y}px)`;
        });
    });
}

// Init: trigger typewriter on intro if visible
document.addEventListener('DOMContentLoaded', () => {
    // Intro is already visible, no typewriter needed for it (it uses CSS animation)
});
