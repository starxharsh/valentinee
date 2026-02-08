document.addEventListener('DOMContentLoaded', () => {
    // ===== ELEMENTS =====
    const yesBtn = document.getElementById('yesBtn');
    const noBtn = document.getElementById('noBtn');
    const buttonsContainer = document.querySelector('.buttons-container');
    const successMessage = document.getElementById('successMessage');
    const cardContent = document.querySelector('.card-content');
    const bgMusic = document.getElementById('bgMusic');
    const muteBtn = document.getElementById('muteBtn');
    const muteIcon = document.getElementById('muteIcon');
    const changeSongBtn = document.getElementById('changeSongBtn');
    const particleCanvas = document.getElementById('particleCanvas');
    const cursorCanvas = document.getElementById('cursorCanvas');
    const touchCanvas = document.getElementById('touchCanvas');
    const particleCtx = particleCanvas.getContext('2d');
    const cursorCtx = cursorCanvas.getContext('2d');
    const touchCtx = touchCanvas.getContext('2d');
    const titleElement = document.querySelector('h1');
    const subtitleElement = document.querySelector('.subtitle');
    const showReasonsBtn = document.getElementById('showReasonsBtn');
    const reasonsContainer = document.getElementById('reasonsContainer');
    const sendLoveFab = document.getElementById('sendLoveFab');
    const scratchOverlay = document.getElementById('scratchOverlay');
    const mainHeart = document.getElementById('mainHeart');
    const compatFill = document.getElementById('compatFill');
    const compatPercent = document.getElementById('compatPercent');

    let isPlaying = false;

    // ===== WHATSAPP CONFIG =====
    const WHATSAPP_NUMBER = '919303431128';
    const WHATSAPP_MESSAGE = 'Hi Harsh! 💕';

    // ===== LOVE COMPATIBILITY ANIMATION =====
    setTimeout(() => {
        let percent = 0;
        const interval = setInterval(() => {
            percent += 1;
            if (compatFill) compatFill.style.width = percent + '%';
            if (compatPercent) compatPercent.textContent = percent + '%';
            if (percent >= 100) {
                clearInterval(interval);
                if (compatPercent) compatPercent.textContent = '100% Perfect! 💕';
            }
        }, 30);
    }, 500);

    // ===== SCRATCH CARD =====
    if (scratchOverlay) {
        let scratchCount = 0;

        const revealMessage = () => {
            scratchCount++;
            if (scratchCount >= 3) {
                scratchOverlay.classList.add('revealed');
            }
        };

        scratchOverlay.addEventListener('click', revealMessage);
        scratchOverlay.addEventListener('touchstart', revealMessage);

        // Swipe to reveal
        let touchStartX = 0;
        scratchOverlay.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        });
        scratchOverlay.addEventListener('touchmove', (e) => {
            const diff = Math.abs(e.touches[0].clientX - touchStartX);
            if (diff > 50) {
                scratchOverlay.classList.add('revealed');
            }
        });
    }

    // ===== DOUBLE TAP HEART BURST =====
    if (mainHeart) {
        let lastTap = 0;

        const createHeartBurst = (x, y) => {
            const hearts = ['❤️', '💕', '💖', '💗', '💓'];
            for (let i = 0; i < 8; i++) {
                const heart = document.createElement('div');
                heart.className = 'heart-burst';
                heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
                heart.style.left = (x + (Math.random() - 0.5) * 100) + 'px';
                heart.style.top = (y + (Math.random() - 0.5) * 100) + 'px';
                document.body.appendChild(heart);
                setTimeout(() => heart.remove(), 800);
            }
        };

        mainHeart.addEventListener('click', (e) => {
            const now = Date.now();
            if (now - lastTap < 300) {
                // Double tap detected!
                createHeartBurst(e.clientX, e.clientY);
                confetti({
                    particleCount: 30,
                    spread: 60,
                    origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }
                });
            }
            lastTap = now;
        });

        mainHeart.style.cursor = 'pointer';
    }

    // ===== SHAKE DETECTION (Mobile) =====
    const isMobile = 'ontouchstart' in window;

    if (isMobile && window.DeviceMotionEvent) {
        let shakeThreshold = 15;
        let lastShake = 0;

        window.addEventListener('devicemotion', (e) => {
            const acc = e.accelerationIncludingGravity;
            if (!acc) return;

            const total = Math.abs(acc.x) + Math.abs(acc.y) + Math.abs(acc.z);

            if (total > shakeThreshold) {
                const now = Date.now();
                if (now - lastShake > 1000) {
                    lastShake = now;
                    // Shake surprise - burst of hearts!
                    const roses = ['🌹', '💕', '❤️', '💖', '🌷'];
                    for (let i = 0; i < 20; i++) {
                        setTimeout(() => {
                            const rose = document.createElement('div');
                            rose.className = 'falling-rose';
                            rose.textContent = roses[Math.floor(Math.random() * roses.length)];
                            rose.style.left = (Math.random() * 100) + 'vw';
                            document.body.appendChild(rose);
                            setTimeout(() => rose.remove(), 4000);
                        }, i * 50);
                    }
                }
            }
        });
    }

    // ===== SONG SWITCHER =====
    const songs = ['assets/sheesha.mp3', 'assets/song2.mp3', 'assets/song3.mp3'];
    let currentSongIndex = 0;

    if (changeSongBtn) {
        changeSongBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentSongIndex = (currentSongIndex + 1) % songs.length;
            bgMusic.src = songs[currentSongIndex];
            if (isPlaying) bgMusic.play();
        });
    }

    // ===== REASONS TOGGLE =====
    if (showReasonsBtn && reasonsContainer) {
        showReasonsBtn.addEventListener('click', () => {
            reasonsContainer.classList.toggle('hidden');
            showReasonsBtn.innerHTML = reasonsContainer.classList.contains('hidden')
                ? '<i class="fas fa-heart"></i> Why I Love You'
                : '<i class="fas fa-heart"></i> Hide Reasons';
        });
    }

    // ===== FILL SCREEN WITH ROSES (FAB Button) =====
    if (sendLoveFab) {
        sendLoveFab.addEventListener('click', () => {
            const roses = ['🌹', '🌷', '🌸', '💐', '🌺', '🥀'];
            for (let i = 0; i < 50; i++) {
                setTimeout(() => {
                    const rose = document.createElement('div');
                    rose.className = 'falling-rose';
                    rose.textContent = roses[Math.floor(Math.random() * roses.length)];
                    rose.style.left = (Math.random() * 100) + 'vw';
                    rose.style.fontSize = (1 + Math.random() * 2) + 'rem';
                    rose.style.animationDuration = (2 + Math.random() * 3) + 's';
                    document.body.appendChild(rose);
                    setTimeout(() => rose.remove(), 5000);
                }, i * 50);
            }
        });
    }

    // ===== COUNTDOWN TIMER =====
    function updateCountdown() {
        const valentine = new Date('February 14, 2026 00:00:00').getTime();
        const now = new Date().getTime();
        const diff = valentine - now;

        if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const secs = Math.floor((diff % (1000 * 60)) / 1000);

            const daysEl = document.getElementById('countDays');
            const hoursEl = document.getElementById('countHours');
            const minsEl = document.getElementById('countMins');
            const secsEl = document.getElementById('countSecs');

            if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
            if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
            if (minsEl) minsEl.textContent = String(mins).padStart(2, '0');
            if (secsEl) secsEl.textContent = String(secs).padStart(2, '0');
        }
    }
    setInterval(updateCountdown, 1000);
    updateCountdown();

    // ===== TOUCH RIPPLE (Mobile) =====
    let touchRipples = [];

    function resizeTouchCanvas() {
        touchCanvas.width = window.innerWidth;
        touchCanvas.height = window.innerHeight;
    }

    if (isMobile && touchCanvas) {
        resizeTouchCanvas();
        window.addEventListener('resize', resizeTouchCanvas);
        document.addEventListener('touchstart', (e) => {
            for (let t of e.touches) {
                touchRipples.push({ x: t.clientX, y: t.clientY, radius: 5, alpha: 0.6 });
            }
        }, { passive: true });

        (function animateRipples() {
            touchCtx.clearRect(0, 0, touchCanvas.width, touchCanvas.height);
            touchRipples = touchRipples.filter(r => r.alpha > 0.01);
            touchRipples.forEach(r => {
                r.radius += 2; r.alpha *= 0.95;
                touchCtx.beginPath();
                touchCtx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
                touchCtx.strokeStyle = `rgba(255, 45, 85, ${r.alpha})`;
                touchCtx.lineWidth = 2;
                touchCtx.stroke();
            });
            requestAnimationFrame(animateRipples);
        })();
    }

    // ===== CURSOR TRAIL (Desktop) =====
    let cursorTrail = [];

    if (!isMobile && cursorCanvas) {
        cursorCanvas.width = window.innerWidth;
        cursorCanvas.height = window.innerHeight;
        window.addEventListener('resize', () => {
            cursorCanvas.width = window.innerWidth;
            cursorCanvas.height = window.innerHeight;
        });

        document.addEventListener('mousemove', (e) => {
            cursorTrail.push({ x: e.clientX, y: e.clientY });
            if (cursorTrail.length > 20) cursorTrail.shift();
        });

        (function animateTrail() {
            cursorCtx.clearRect(0, 0, cursorCanvas.width, cursorCanvas.height);
            cursorTrail.forEach((p, i) => {
                const progress = i / cursorTrail.length;
                cursorCtx.beginPath();
                cursorCtx.arc(p.x, p.y, 4 + progress * 8, 0, Math.PI * 2);
                cursorCtx.fillStyle = `rgba(255, 45, 85, ${progress * 0.6})`;
                cursorCtx.fill();
            });
            requestAnimationFrame(animateTrail);
        })();
    }

    // ===== PARTICLES =====
    let particles = [];
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;

    for (let i = 0; i < 50; i++) {
        particles.push({
            x: Math.random() * particleCanvas.width,
            y: Math.random() * particleCanvas.height,
            size: Math.random() * 3 + 1,
            speedX: (Math.random() - 0.5) * 0.5,
            speedY: (Math.random() - 0.5) * 0.5,
            opacity: Math.random() * 0.5 + 0.2
        });
    }

    (function animateParticles() {
        particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
        particles.forEach(p => {
            p.x += p.speedX; p.y += p.speedY;
            if (p.x < 0) p.x = particleCanvas.width;
            if (p.x > particleCanvas.width) p.x = 0;
            if (p.y < 0) p.y = particleCanvas.height;
            if (p.y > particleCanvas.height) p.y = 0;
            particleCtx.beginPath();
            particleCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            particleCtx.fillStyle = `rgba(255, 182, 193, ${p.opacity})`;
            particleCtx.fill();
        });
        requestAnimationFrame(animateParticles);
    })();

    window.addEventListener('resize', () => {
        particleCanvas.width = window.innerWidth;
        particleCanvas.height = window.innerHeight;
    });

    // ===== AUDIO =====
    document.body.addEventListener('click', () => {
        if (!isPlaying && bgMusic) {
            bgMusic.play().then(() => { isPlaying = true; updateMuteIcon(); }).catch(() => { });
        }
    }, { once: true });

    muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (bgMusic.paused) { bgMusic.play(); isPlaying = true; }
        else { bgMusic.pause(); isPlaying = false; }
        updateMuteIcon();
    });

    function updateMuteIcon() {
        muteIcon.classList.toggle('fa-volume-high', !bgMusic.paused);
        muteIcon.classList.toggle('fa-volume-xmark', bgMusic.paused);
    }

    // ==========================================
    // ===== YES & NO BUTTONS - SWAP EFFECT =====
    // ==========================================

    let noClickCount = 0;
    let hasConverted = false;
    let isSwapped = false;
    const emotions = ['😢', '🥺', '😭', '😿', '💔', '🙏', '😔', '🥹', '😩', '😤'];

    const prompts = [
        { title: "Please, Aishwarya? 🥺", subtitle: "Just think about it..." },
        { title: "I really like you! 😢", subtitle: "Don't break my heart..." },
        { title: "Pretty please? 🙏", subtitle: "I promise to be good!" },
        { title: "You're making me cry! 😭", subtitle: "Is this a no forever?" },
        { title: "Okay fine... 💖", subtitle: "You win! Click any button!" }
    ];

    function swapButtons() {
        if (isSwapped) {
            buttonsContainer.insertBefore(yesBtn, noBtn);
        } else {
            buttonsContainer.insertBefore(noBtn, yesBtn);
        }
        isSwapped = !isSwapped;
        noBtn.style.transform = 'scale(0.9)';
        setTimeout(() => { noBtn.style.transform = 'scale(1)'; }, 150);
    }

    function handleNoClick(e) {
        e.preventDefault();
        e.stopPropagation();

        if (hasConverted) return;

        noClickCount++;
        noBtn.querySelector('.btn-icon').textContent = emotions[noClickCount % emotions.length];
        swapButtons();

        if (noClickCount <= prompts.length) {
            titleElement.textContent = prompts[noClickCount - 1].title;
            subtitleElement.textContent = prompts[noClickCount - 1].subtitle;
        }

        if (noClickCount >= 5) {
            hasConverted = true;
            noBtn.querySelector('.btn-text').textContent = 'Yes!';
            noBtn.querySelector('.btn-icon').textContent = '💖';
            noBtn.classList.remove('no-btn');
            noBtn.classList.add('yes-btn');
            noBtn.style.background = 'linear-gradient(135deg, #ff2d55, #c9184a)';
            noBtn.style.color = 'white';
            noBtn.style.border = 'none';

            titleElement.textContent = "I knew you'd say Yes! 💕";
            subtitleElement.textContent = "Now click any button!";

            noBtn.removeEventListener('click', handleNoClick);
            noBtn.removeEventListener('touchend', handleNoClick);
            noBtn.addEventListener('click', triggerSuccess);
        }
    }

    noBtn.addEventListener('click', handleNoClick);
    noBtn.addEventListener('touchend', handleNoClick);

    yesBtn.addEventListener('click', triggerSuccess);

    function triggerSuccess() {
        const colors = ['#ff2d55', '#ff8fa3', '#ffb3c1', '#ffffff'];
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 }, colors });

        cardContent.classList.add('hidden');
        successMessage.classList.remove('hidden');

        if (bgMusic.paused) { bgMusic.play(); isPlaying = true; updateMuteIcon(); }

        setTimeout(() => {
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`, '_blank');
        }, 2000);
    }
});
