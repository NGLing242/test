// Particle background effect
(function() {
    const container = document.getElementById('particles');
    if (!container) return;

    const colors = ['rgba(255,107,157,0.6)', 'rgba(156,39,176,0.5)', 'rgba(206,147,216,0.4)', 'rgba(255,118,117,0.5)', 'rgba(250,177,160,0.4)'];

    function createParticle() {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 6 + 2;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = Math.random() * 100 + '%';
        p.style.background = colors[Math.floor(Math.random() * colors.length)];
        p.style.animationDuration = (Math.random() * 8 + 8) + 's';
        p.style.animationDelay = (Math.random() * 5) + 's';
        container.appendChild(p);

        setTimeout(() => p.remove(), 16000);
    }

    for (let i = 0; i < 20; i++) {
        setTimeout(createParticle, i * 300);
    }
    setInterval(createParticle, 800);
})();
