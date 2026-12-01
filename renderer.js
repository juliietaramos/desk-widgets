const { ipcRenderer } = require('electron');

function renderCalendar() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const today = now.getDate();

    const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
    const weekdays = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];

    document.getElementById('month-name').textContent = months[month];
    document.getElementById('day-number').textContent = String(today).padStart(2, '0');
    document.getElementById('weekday-name').textContent = weekdays[now.getDay()];

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const grid = document.getElementById('calendar-grid');
    grid.innerHTML = '';

    for (let i = 0; i < firstDay; i++) {
        grid.appendChild(document.createElement('span'));
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const cell = document.createElement('span');
        cell.textContent = d;
        if (d === today) {
            cell.classList.add('today');
        }
        grid.appendChild(cell);
    }
}

ipcRenderer.on('apply-config', (event, cfg) => {
    const root = document.documentElement;
    root.style.setProperty('--bg-color-1', cfg.bgColor1);
    root.style.setProperty('--bg-color-2', cfg.bgColor2);
    root.style.setProperty('--accent-color', cfg.accentColor);
    root.style.setProperty('--text-color', cfg.textColor);
    root.style.setProperty('--font-family', cfg.fontFamily);
    root.style.setProperty('--widget-scale', cfg.scale || 1);

    const card = document.querySelector('.widget-card');
    card.classList.toggle('unlocked', !cfg.locked);

    renderCalendar();
});

document.querySelector('.widget-card').addEventListener('dblclick', () => {
    ipcRenderer.send('open-editor');
});

renderCalendar();
setInterval(renderCalendar, 60000);