document.addEventListener('DOMContentLoaded', () => {
    // ===== ELEMENTS =====
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    const messagesContainer = document.getElementById('messagesContainer');
    const addMessageBtn = document.getElementById('addMessageBtn');
    const saveBtn = document.getElementById('saveBtn');
    const saveConfirmation = document.getElementById('saveConfirmation');

    let messageCount = 1;
    let currentlyPlaying = null; // Track currently playing audio

    // ===== PARTICLE SYSTEM =====
    let particles = [];
    const particleCount = 40;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.speedY = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.4 + 0.1;
            this.fadeSpeed = Math.random() * 0.008 + 0.003;
            this.growing = false;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.growing) {
                this.opacity += this.fadeSpeed;
                if (this.opacity >= 0.6) this.growing = false;
            } else {
                this.opacity -= this.fadeSpeed;
                if (this.opacity <= 0.1) this.growing = true;
            }

            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 182, 193, ${this.opacity})`;
            ctx.shadowBlur = 8;
            ctx.shadowColor = 'rgba(255, 45, 85, 0.4)';
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    }

    resizeCanvas();
    initParticles();
    animateParticles();
    window.addEventListener('resize', () => {
        resizeCanvas();
        initParticles();
    });

    // ===== AUDIO MANAGEMENT =====
    function stopAllAudio() {
        const allPlayers = document.querySelectorAll('.audio-player');
        const allPlayBtns = document.querySelectorAll('.play-audio-btn');
        const allStatuses = document.querySelectorAll('.audio-status');
        const allBoxes = document.querySelectorAll('.message-box');

        allPlayers.forEach(player => {
            player.pause();
            player.currentTime = 0;
        });

        allPlayBtns.forEach(btn => {
            btn.classList.remove('playing');
            btn.innerHTML = '<i class="fas fa-play"></i>';
        });

        allStatuses.forEach(status => {
            status.textContent = 'Ready';
        });

        allBoxes.forEach(box => {
            box.classList.remove('active');
        });

        currentlyPlaying = null;
    }

    function playAudio(messageBox) {
        const audioPlayer = messageBox.querySelector('.audio-player');
        const playBtn = messageBox.querySelector('.play-audio-btn');
        const status = messageBox.querySelector('.audio-status');

        if (!audioPlayer.src) return;

        // If this audio is already playing, pause it
        if (currentlyPlaying === audioPlayer) {
            audioPlayer.pause();
            playBtn.classList.remove('playing');
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
            status.textContent = 'Paused';
            messageBox.classList.remove('active');
            currentlyPlaying = null;
            return;
        }

        // Stop any other playing audio
        stopAllAudio();

        // Play this audio
        audioPlayer.play().then(() => {
            currentlyPlaying = audioPlayer;
            playBtn.classList.add('playing');
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            status.textContent = 'Playing...';
            messageBox.classList.add('active');
        }).catch(err => {
            console.log('Audio play error:', err);
            status.textContent = 'Error';
        });
    }

    // ===== MESSAGE BOX MANAGEMENT =====
    function createMessageBox(index) {
        const messageBox = document.createElement('div');
        messageBox.className = 'message-box';
        messageBox.dataset.index = index;

        const audioId = `audio-${index}`;

        messageBox.innerHTML = `
            <div class="message-header">
                <span class="message-number">💕 Message ${index + 1}</span>
                <button class="delete-message-btn" title="Remove this message">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <textarea 
                placeholder="Write something sweet..."
                rows="2"
            ></textarea>
            
            <div class="audio-attachment">
                <input type="file" class="audio-input" accept="audio/*" id="${audioId}">
                <label for="${audioId}" class="audio-label">
                    <i class="fas fa-music"></i>
                    <span>Add a song</span>
                </label>
                <div class="audio-preview hidden">
                    <span class="audio-name"></span>
                    <div class="audio-controls">
                        <button class="play-audio-btn" title="Play/Pause">
                            <i class="fas fa-play"></i>
                        </button>
                        <span class="audio-status">Ready</span>
                    </div>
                    <audio class="audio-player"></audio>
                    <button class="remove-audio-btn" title="Remove audio">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;

        setupMessageBoxListeners(messageBox);
        return messageBox;
    }

    function setupMessageBoxListeners(messageBox) {
        // Delete message button
        const deleteBtn = messageBox.querySelector('.delete-message-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (messagesContainer.children.length > 1) {
                // Stop audio if this box is playing
                const audioPlayer = messageBox.querySelector('.audio-player');
                if (currentlyPlaying === audioPlayer) {
                    stopAllAudio();
                }

                messageBox.style.animation = 'messageSlideOut 0.2s ease-out forwards';
                setTimeout(() => {
                    messageBox.remove();
                    updateMessageNumbers();
                }, 200);
            } else {
                messageBox.querySelector('textarea').value = '';
                clearAudio(messageBox);
            }
        });

        // Audio input
        const audioInput = messageBox.querySelector('.audio-input');
        const audioLabel = messageBox.querySelector('.audio-label');
        const audioPreview = messageBox.querySelector('.audio-preview');
        const audioName = messageBox.querySelector('.audio-name');
        const audioPlayer = messageBox.querySelector('.audio-player');
        const playBtn = messageBox.querySelector('.play-audio-btn');
        const status = messageBox.querySelector('.audio-status');
        const removeAudioBtn = messageBox.querySelector('.remove-audio-btn');

        audioInput.addEventListener('change', (e) => {
            e.stopPropagation();
            const file = e.target.files[0];
            if (file) {
                audioLabel.classList.add('hidden');
                audioPreview.classList.remove('hidden');
                audioName.innerHTML = `<i class="fas fa-music"></i> ${file.name}`;

                const audioUrl = URL.createObjectURL(file);
                audioPlayer.src = audioUrl;
                status.textContent = 'Ready';
            }
        });

        // Play button click
        playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            playAudio(messageBox);
        });

        // Audio ended
        audioPlayer.addEventListener('ended', () => {
            playBtn.classList.remove('playing');
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
            status.textContent = 'Finished';
            messageBox.classList.remove('active');
            currentlyPlaying = null;
        });

        // Remove audio button
        removeAudioBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentlyPlaying === audioPlayer) {
                stopAllAudio();
            }
            clearAudio(messageBox);
        });

        // Click on message box to play audio
        messageBox.addEventListener('click', (e) => {
            // Don't trigger if clicking on interactive elements
            if (e.target.closest('textarea') ||
                e.target.closest('button') ||
                e.target.closest('label') ||
                e.target.closest('input')) {
                return;
            }

            if (audioPlayer.src) {
                playAudio(messageBox);
            }
        });

        // Prevent textarea from triggering box click
        messageBox.querySelector('textarea').addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    function clearAudio(messageBox) {
        const audioInput = messageBox.querySelector('.audio-input');
        const audioLabel = messageBox.querySelector('.audio-label');
        const audioPreview = messageBox.querySelector('.audio-preview');
        const audioPlayer = messageBox.querySelector('.audio-player');
        const playBtn = messageBox.querySelector('.play-audio-btn');
        const status = messageBox.querySelector('.audio-status');

        audioInput.value = '';
        audioPlayer.src = '';
        audioPreview.classList.add('hidden');
        audioLabel.classList.remove('hidden');
        playBtn.classList.remove('playing');
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        status.textContent = 'Ready';
        messageBox.classList.remove('active');
    }

    function updateMessageNumbers() {
        const boxes = messagesContainer.querySelectorAll('.message-box');
        boxes.forEach((box, index) => {
            box.dataset.index = index;
            box.querySelector('.message-number').textContent = `💕 Message ${index + 1}`;

            const audioInput = box.querySelector('.audio-input');
            const audioLabel = box.querySelector('.audio-label');
            const newId = `audio-${index}`;
            audioInput.id = newId;
            audioLabel.setAttribute('for', newId);
        });
        messageCount = boxes.length;
    }

    // Add new message box
    addMessageBtn.addEventListener('click', () => {
        const newBox = createMessageBox(messageCount);
        messagesContainer.appendChild(newBox);
        messageCount++;

        newBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        newBox.querySelector('textarea').focus();
    });

    // Setup initial message box listeners
    const initialBox = document.querySelector('.message-box');
    setupMessageBoxListeners(initialBox);

    // ===== SAVE FUNCTIONALITY =====
    saveBtn.addEventListener('click', () => {
        stopAllAudio(); // Stop any playing audio

        const messages = [];
        const boxes = messagesContainer.querySelectorAll('.message-box');

        boxes.forEach((box, index) => {
            const textarea = box.querySelector('textarea');
            const audioInput = box.querySelector('.audio-input');

            const messageData = {
                index: index + 1,
                content: textarea.value.trim(),
                hasAudio: audioInput.files.length > 0,
                audioName: audioInput.files[0]?.name || null
            };

            if (messageData.content || messageData.hasAudio) {
                messages.push(messageData);
            }
        });

        localStorage.setItem('valentineLoveMessages', JSON.stringify({
            messages: messages,
            timestamp: new Date().toISOString()
        }));

        messagesContainer.classList.add('hidden');
        addMessageBtn.classList.add('hidden');
        document.querySelector('.action-buttons').classList.add('hidden');
        saveConfirmation.classList.remove('hidden');
    });

    // ===== ADD ANIMATION FOR DELETE =====
    const style = document.createElement('style');
    style.textContent = `
        @keyframes messageSlideOut {
            from { opacity: 1; transform: translateX(0); }
            to { opacity: 0; transform: translateX(-20px); }
        }
    `;
    document.head.appendChild(style);
});
