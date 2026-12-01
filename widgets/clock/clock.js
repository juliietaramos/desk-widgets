const { ipcRenderer } = require('electron');
const translations = require('../../i18n');

let currentLang = 'es';

function renderClock() {
    const t = translations[currentLang] || translations.es;
    const now = new Date();

    const shortDay = t.shortWeekdays[now.getDay()];
    const dayNum = String(now.getDate()).padStart(2, '0');
    document.getElementById('short-date').textContent = `${shortDay} ${dayNum}`;

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('clock-time').textContent = `${hours}:${minutes}`;
}

ipcRenderer.on('apply-config', (event, data) => {
    currentLang = data.lang || 'es';
    const cfg = data.config;
    const card = document.querySelector('.clock-card');
    card.classList.toggle('unlocked', !cfg.locked);
    card.dataset.style = cfg.style || 'winged';
    renderClock();
});

document.querySelector('.clock-card').addEventListener('dblclick', () => {
    ipcRenderer.send('open-editor', 'clock');
});

renderClock();
setInterval(renderClock, 1000);