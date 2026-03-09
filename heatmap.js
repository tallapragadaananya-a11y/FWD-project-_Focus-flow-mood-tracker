document.addEventListener('DOMContentLoaded', () => {
    const logs = JSON.parse(localStorage.getItem('focusLogs')) || [];

    // Habit filter (kept for future use or summary)
    const habitFilter = document.getElementById('habit-filter');
    if (logs.length > 0) {
        const uniqueHabits = [...new Set(logs.map(log => log.habit))].sort();
        uniqueHabits.forEach(h => {
            const opt = document.createElement('option');
            opt.value = opt.textContent = h;
            habitFilter.appendChild(opt);
        });
    }

    // Calendar View
    function renderCalendar() {
        const grid = document.getElementById('calendar-grid');
        grid.innerHTML = '';

        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Weekday headers
        ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(day => {
            const h = document.createElement('div');
            h.textContent = day;
            h.style = 'text-align:center; font-weight:bold; padding:6px; background:#eee;';
            grid.appendChild(h);
        });

        // Empty slots before day 1
        for (let i = 0; i < firstDay; i++) {
            grid.appendChild(document.createElement('div'));
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
            const dayLogs = logs.filter(l => l.timestamp.startsWith(dateStr));

            const cell = document.createElement('div');
            cell.style = `
                height: 48px;
                border: 1px solid #ccc;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.1rem;
                background: ${dayLogs.length === 0 
                    ? (document.body.classList.contains('dark') ? '#0f172a' : '#f8f9fa')
                    : getMoodColor(averageMood(dayLogs))};
                color: ${dayLogs.length > 0 ? '#000' : '#999'};
            `;
            cell.textContent = d;

            if (dayLogs.length > 0) {
                cell.title = `Avg mood: ${averageMood(dayLogs).toFixed(1)}`;
            }

            grid.appendChild(cell);
        }
    }

    function averageMood(dayLogs) {
        if (!dayLogs.length) return 0;
        const sum = dayLogs.reduce((s, l) => s + ({'🤩':5,'🙂':4,'😐':3,'😫':2,'😡':1}[l.mood] || 0), 0);
        return sum / dayLogs.length;
    }

    function getMoodColor(avg) {
        const isDark = document.body.classList.contains('dark');
        if (avg >= 4) return isDark ? '#fde68a' : '#fefcbf';
        if (avg >= 3) return isDark ? '#93c5fd' : '#c3dafe';
        if (avg >= 2) return isDark ? '#fca5a5' : '#fed7d7';
        return isDark ? '#f87171' : '#fca5a5';
    }

    // Weekly / Monthly Summary
    function renderSummary(view = 'weekly') {
        const container = document.getElementById(view + '-summary');
        container.innerHTML = '';

        let periods = [];
        if (view === 'weekly') {
            for (let i = 0; i < 8; i++) {
                const start = new Date();
                start.setDate(start.getDate() - start.getDay() - i * 7);
                const end = new Date(start);
                end.setDate(end.getDate() + 6);
                periods.push({start, end, label: `Week ${i+1}`});
            }
        } else {
            for (let i = 0; i < 6; i++) {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                periods.push({
                    start: d,
                    end: new Date(d.getFullYear(), d.getMonth()+1, 0),
                    label: d.toLocaleString('default', {month:'long', year:'numeric'})
                });
            }
        }

        periods.reverse().forEach(p => {
            const periodLogs = logs.filter(l => {
                const t = new Date(l.timestamp);
                return t >= p.start && t <= p.end;
            });

            const avgMood = periodLogs.length 
                ? (periodLogs.reduce((s,l) => s + ({'🤩':5,'🙂':4,'😐':3,'😫':2,'😡':1}[l.mood]||0), 0) / periodLogs.length).toFixed(1)
                : '—';

            const card = document.createElement('div');
            card.style = `
                background: ${document.body.classList.contains('dark') ? '#1e293b' : 'white'};
                border: 2px solid ${document.body.classList.contains('dark') ? '#475569' : '#000'};
                padding: 16px; 
                margin: 12px; 
                text-align: center;
                color: ${document.body.classList.contains('dark') ? '#f1f5f9' : '#333'};
            `;
            card.innerHTML = `
                <h3>${p.label}</h3>
                <p>Sessions: <strong>${periodLogs.length}</strong></p>
                <p>Avg Mood: <strong>${avgMood}</strong></p>
            `;
            container.appendChild(card);
        });
    }

    // Tab buttons
    document.querySelectorAll('.summary-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.summary-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.summary-view').forEach(v => v.style.display = 'none');
            document.getElementById(btn.dataset.view + '-summary').style.display = 'block';
            renderSummary(btn.dataset.view);
        });
    });

    // Initial render
    renderCalendar();
    renderSummary('weekly');
});