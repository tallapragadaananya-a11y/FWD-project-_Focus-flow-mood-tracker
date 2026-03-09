document.addEventListener('DOMContentLoaded', () => {
    const logs = JSON.parse(localStorage.getItem('focusLogs')) || [];
    const list = document.getElementById('history-list');

    logs.forEach(log => {
        const item = document.createElement('li');
        item.textContent = `${log.timestamp}: ${log.habit} for ${log.duration / 60} mins, Mood: ${log.mood}, Distractions: ${log.distractions}, Focus Purity: ${Math.round((log.duration / (parseInt(log.duration) + log.distractions * 10)) * 100)}%`+ (log.notes ? ` • Notes: ${log.notes.substring(0,60)}${log.notes.length>60?'...':''}` : '');
        list.appendChild(item);
    });
});
document.addEventListener('DOMContentLoaded', () => {
    let logs = JSON.parse(localStorage.getItem('focusLogs')) || [];
    const list = document.getElementById('history-list');
    const clearAllBtn = document.getElementById('clear-history');

    function renderHistory() {
        list.innerHTML = '';

        if (logs.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.textContent = "No sessions logged yet.";
            emptyMsg.style.textAlign = 'center';
            emptyMsg.style.color = '#777';
            emptyMsg.style.padding = '40px';
            list.appendChild(emptyMsg);
            return;
        }

        logs.forEach((log, index) => {
            const item = document.createElement('div');
            item.className = 'history-item';

            const content = document.createElement('span');
            const durationMin = Math.floor(log.duration / 60);
            const durationSec = log.duration % 60;
            content.textContent = 
                `${new Date(log.timestamp).toLocaleString()}  •  ` +
                `${log.habit}  •  ${durationMin}m ${durationSec}s  •  ` +
                `Mood: ${log.mood}  •  Distractions: ${log.distractions}`;

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '🗑️';   // or '×' or use an icon font
            deleteBtn.title = 'Delete this session';
            deleteBtn.onclick = () => {
                if (confirm(`Delete this session (${log.habit} - ${log.mood})?`)) {
                    logs.splice(index, 1);
                    localStorage.setItem('focusLogs', JSON.stringify(logs));
                    renderHistory();           // refresh list
                    // Optional: notify other open tabs/pages
                    window.dispatchEvent(new Event('storage'));
                }
            };

            item.appendChild(content);
            item.appendChild(deleteBtn);
            list.appendChild(item);
        });
    }

    renderHistory();

    // Clear all (with stronger confirmation)
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', () => {
            if (logs.length === 0) {
                alert("History is already empty.");
                return;
            }

            if (confirm("⚠️ This will permanently delete ALL sessions and mood logs.\nAre you sure?")) {
                localStorage.removeItem('focusLogs');
                logs = [];
                renderHistory();
                alert("All history has been cleared.");
            }
        });
    }
});
