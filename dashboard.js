document.addEventListener('DOMContentLoaded', () => {
    const logs = JSON.parse(localStorage.getItem('focusLogs')) || [];

    // Username + Logout
    const greetingEl = document.getElementById('greeting');
    const logoutBtn = document.getElementById('logout-btn');
    const userData = JSON.parse(localStorage.getItem('focusUser'));
    if (userData && userData.username) greetingEl.textContent = `Hi, ${userData.username}`;

    logoutBtn.addEventListener('click', () => {
        if (confirm("Log out?")) {
            localStorage.removeItem('focusUser');
            window.location.href = 'login.html';
        }
    });

    // Dark Mode with persistence
    const toggleBtn = document.getElementById('theme-toggle');

    // Load saved preference
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark');
        toggleBtn.textContent = '☀️ Light';
    }

    // Toggle + Save
    toggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        
        if (document.body.classList.contains('dark')) {
            toggleBtn.textContent = '☀️ Light';
            localStorage.setItem('darkMode', 'enabled');
        } else {
            toggleBtn.textContent = '🌙 Dark';
            localStorage.setItem('darkMode', 'disabled');
        }
    });

    // Stats
    function updateStats() {
        let streak = 0;
        if (logs.length > 0) {
            const sorted = [...new Set(logs.map(l => l.timestamp.split('T')[0]))].sort().reverse();
            let current = new Date();
            streak = 1;
            for (let i = 1; i < sorted.length; i++) {
                current.setDate(current.getDate() - 1);
                if (current.toISOString().split('T')[0] === sorted[i]) streak++;
                else break;
            }
        }

        document.getElementById('streak-count').textContent = `${streak} days`;
        document.getElementById('total-sessions').textContent = logs.length;

        let moodSum = 0, count = 0;
        logs.forEach(l => {
            const s = {'🤩':5,'🙂':4,'😐':3,'😫':2,'😡':1}[l.mood] || 0;
            if (s) { moodSum += s; count++; }
        });
        document.getElementById('avg-mood').textContent = count ? (moodSum/count).toFixed(1) : '—';

        const habitCount = logs.reduce((acc, l) => { acc[l.habit] = (acc[l.habit]||0)+1; return acc; }, {});
        let top = '—', max = 0;
        for (let [h, c] of Object.entries(habitCount)) {
            if (c > max) { max = c; top = h; }
        }
        document.getElementById('top-habit').textContent = top;
    }
    updateStats();

    // Quick Mood Log
    const habitSelect = document.getElementById('quick-habit-select');
    const submitBtn = document.getElementById('submit-quick-mood');
    const notesArea = document.getElementById('quick-notes');

    const habits = ["Exercise","Reading","Meditation","Journaling","Walking","Drinking water","Healthy meal","No social media","Sleep routine"];
    habits.forEach(h => {
        const opt = document.createElement('option');
        opt.value = opt.textContent = h;
        habitSelect.appendChild(opt);
    });

    submitBtn.addEventListener('click', () => {
        const moodEl = document.querySelector('input[name="quick-mood"]:checked');
        if (!moodEl) return alert("Please choose a mood emoji");

        const log = {
            habit: habitSelect.value || "General mood",
            duration: 0,
            timestamp: new Date().toISOString(),
            mood: moodEl.value,
            distractions: 0,
            notes: notesArea.value.trim()
        };

        let allLogs = JSON.parse(localStorage.getItem('focusLogs')) || [];
        allLogs.push(log);
        localStorage.setItem('focusLogs', JSON.stringify(allLogs));

        alert("Mood saved!");
        notesArea.value = '';
        document.querySelectorAll('input[name="quick-mood"]').forEach(r => r.checked = false);
        habitSelect.value = '';
        updateStats();
    });
});