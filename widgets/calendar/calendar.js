const { ipcRenderer } = require('electron');
const translations = require('../../i18n');

let currentLang = 'es';
const card = document.querySelector('.widget-card');

function renderCalendar() {
    const t = translations[currentLang] || translations.es;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const today = now.getDate();
    const isRetro = card.dataset.style === 'retro90s';

    const monthEl = document.getElementById('month-name');
    monthEl.textContent = t.months[month];
    monthEl.dataset.year = year;

    document.getElementById('day-number').textContent = String(today).padStart(2, '0');
    document.getElementById('weekday-name').textContent = t.weekdays[now.getDay()];

    const header = document.getElementById('weekdays-header');
    header.innerHTML = t.dayInitials.map(letter => `<span>${letter}</span>`).join('');

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('span');
        empty.classList.add('empty');
        grid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('span');
        cell.textContent = isRetro ? String(d).padStart(2, '0') : d;
        if (d === today) {
            cell.classList.add('today');
        }
        grid.appendChild(cell);
    }
}

ipcRenderer.on('apply-config', (event, data) => {
    currentLang = data.lang || 'es';
    const cfg = data.config;
    card.classList.toggle('unlocked', !cfg.locked);
    card.dataset.style = cfg.style || 'minimal';
    renderCalendar();
});

card.addEventListener('dblclick', () => {
    ipcRenderer.send('open-editor', 'calendar');
});

renderCalendar();
setInterval(renderCalendar, 60000);