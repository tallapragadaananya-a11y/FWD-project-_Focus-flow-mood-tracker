document.addEventListener('DOMContentLoaded', () => {
    const timerDisplay = document.getElementById('timer-display');
    const startBtn = document.getElementById('start-timer');
    const habitSelect = document.getElementById('habit-select');
    const distractionCounter = document.getElementById('distraction-counter');
    const moodModal = document.getElementById('mood-modal');
    const submitMoodBtn = document.getElementById('submit-mood');
    const sessionNotes = document.getElementById('session-notes');

    let timerInterval = null;
    let timeLeft = 0;
    let distractions = 0;
    let isPaused = false;

    // Ambient setup
    const ambientSelect = document.getElementById('ambient-select');
    const customUploadDiv = document.getElementById('custom-upload');
    const customFileInput = document.getElementById('custom-audio');
    const ambientToggle = document.getElementById('ambient-toggle');
    const rainAudio = document.getElementById('rain-audio');
    const whiteAudio = document.getElementById('white-audio');
    const customAudioPlayer = document.getElementById('custom-audio-player');
    let currentAmbient = null;

    ambientSelect.addEventListener('change', () => {
        customUploadDiv.classList.toggle('hidden', ambientSelect.value !== 'custom');
        stopAllAmbient();
        if (ambientSelect.value === 'rain') currentAmbient = rainAudio;
        else if (ambientSelect.value === 'white') currentAmbient = whiteAudio;
        else if (ambientSelect.value === 'custom') currentAmbient = customAudioPlayer;
        else currentAmbient = null;
    });

    customFileInput.addEventListener('change', e => {
        if (e.target.files[0]) {
            customAudioPlayer.src = URL.createObjectURL(e.target.files[0]);
        }
    });

    ambientToggle.addEventListener('change', () => {
        if (ambientToggle.checked && timerInterval) playAmbient();
        else stopAllAmbient();
    });

    function playAmbient() {
        if (currentAmbient) currentAmbient.play().catch(() => {});
    }
    function stopAllAmbient() {
        [rainAudio, whiteAudio, customAudioPlayer].forEach(a => { a.pause(); a.currentTime = 0; });
    }

    // Start timer
    startBtn.addEventListener('click', () => {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
            startBtn.textContent = 'Start';
            stopAllAmbient();
            return;
        }

        const h = parseInt(document.getElementById('hours').value) || 0;
        const m = parseInt(document.getElementById('minutes').value) || 0;
        const s = parseInt(document.getElementById('seconds').value) || 0;
        timeLeft = h*3600 + m*60 + s;

        if (timeLeft < 10) return alert("Minimum 10 seconds");

        document.getElementById('total-duration').textContent = 
            `Total: ${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;

        distractions = 0;
        distractionCounter.textContent = `Distractions: 0`;
        updateDisplay();
        startBtn.textContent = 'Reset';
        timerInterval = setInterval(tick, 1000);
        document.body.classList.add('zen-mode');
        if (ambientToggle.checked) playAmbient();
    });

    function tick() {
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            startBtn.textContent = 'Start';
            document.getElementById('completion-audio').play();
            moodModal.classList.remove('hidden');
            document.body.classList.remove('zen-mode');
            stopAllAmbient();
            return;
        }
        if (!isPaused) timeLeft--;
        updateDisplay();
    }

    function updateDisplay() {
        const h = Math.floor(timeLeft / 3600);
        const m = Math.floor((timeLeft % 3600) / 60);
        const s = timeLeft % 60;
        timerDisplay.textContent = `${h ? h+':' : ''}${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
    }

    // Visibility
    document.addEventListener('visibilitychange', () => {
        if (timerInterval) {
            isPaused = document.hidden;
            if (document.hidden) {
                distractions++;
                distractionCounter.textContent = `Distractions: ${distractions}`;
            }
        }
    });

    // Save with notes
    submitMoodBtn.addEventListener('click', () => {
        const mood = document.querySelector('input[name="mood"]:checked')?.value || '😐';
        const notes = sessionNotes.value.trim();

        const log = {
            habit: habitSelect.value || "Unnamed",
            duration: (parseInt(document.getElementById('hours').value)||0)*3600 +
                      (parseInt(document.getElementById('minutes').value)||0)*60 +
                      (parseInt(document.getElementById('seconds').value)||0) - timeLeft,
            timestamp: new Date().toISOString(),
            mood: mood,
            distractions: distractions,
            notes: notes
        };

        let logs = JSON.parse(localStorage.getItem('focusLogs')) || [];
        logs.push(log);
        localStorage.setItem('focusLogs', JSON.stringify(logs));

        moodModal.classList.add('hidden');
        sessionNotes.value = '';
        distractions = 0;
    });

    // Initial
    updateDisplay();
});