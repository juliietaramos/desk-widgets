const { ipcRenderer } = require('electron');
const translations = require('../../i18n');

let currentLang = 'es';
let lastThumb = '';

let currentTitle = '';
let isPlaying = false;
let currentPosition = 0;
let currentDuration = 0;

const card = document.getElementById('widgetCard');
const coverImg = document.getElementById('coverImg');
const fallbackIcon = document.getElementById('fallbackIcon');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const progressFill = document.getElementById('progressFill');
const timeLabel = document.getElementById('timeLabel');
const playIcon = document.getElementById('playIcon');

function formatSeconds(sec) {
    if (!sec || sec < 0) return '0:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
}

function updateProgressUI() {
    if (currentDuration > 0) {
        const clamped = Math.min(currentPosition, currentDuration);
        const pct = Math.min(100, (clamped / currentDuration) * 100);
        progressFill.style.width = `${pct.toFixed(1)}%`;
        timeLabel.textContent = formatSeconds(clamped);
    } else {
        progressFill.style.width = '0%';
        timeLabel.textContent = formatSeconds(currentPosition);
    }
}

function renderIdle() {
    const t = translations[currentLang] || translations.es;
    currentTitle = '';
    isPlaying = false;
    currentPosition = 0;
    currentDuration = 0;

    trackTitle.textContent = t.musicIdleTitle || 'Nada reproduciéndose';
    trackArtist.textContent = t.musicIdleSubtitle || 'Reproducí música o videos';
    playIcon.textContent = 'play_arrow';
    updateProgressUI();

    if (lastThumb !== '') {
        lastThumb = '';
        coverImg.classList.add('hidden');
        fallbackIcon.classList.remove('hidden');
    }
}

setInterval(() => {
    if (!isPlaying || !currentTitle) return;
    if (currentDuration === 0 || currentPosition < currentDuration) {
        currentPosition += 1;
        updateProgressUI();
    }
}, 1000);

ipcRenderer.on('apply-config', (event, { lang, config }) => {
    currentLang = lang || 'es';
    card.classList.toggle('unlocked', !config.locked);
});

ipcRenderer.on('media-update', (event, data) => {
    if (!data || !data.active || !data.title) {
        renderIdle();
        return;
    }

    const trackChanged = data.title !== currentTitle;
    currentTitle = data.title;
    isPlaying = Boolean(data.isPlaying);
    currentDuration = data.duration || 0;


    const drift = Math.abs((data.position || 0) - currentPosition);
    if (trackChanged || !isPlaying || drift > 3) {
        currentPosition = data.position || 0;
    }

    trackTitle.textContent = data.title;
    trackArtist.textContent = data.artist || '—';
    playIcon.textContent = isPlaying ? 'pause' : 'play_arrow';
    updateProgressUI();

    if (data.thumbnail && data.thumbnail !== lastThumb) {
        lastThumb = data.thumbnail;
        coverImg.src = data.thumbnail;
        coverImg.classList.remove('hidden');
        fallbackIcon.classList.add('hidden');
    } else if (!data.thumbnail && lastThumb !== '') {
        lastThumb = '';
        coverImg.classList.add('hidden');
        fallbackIcon.classList.remove('hidden');
    }
});

document.getElementById('prevBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    currentPosition = 0;
    updateProgressUI();
    ipcRenderer.send('media-control', 'prev');
});

document.getElementById('playPauseBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    isPlaying = !isPlaying;
    playIcon.textContent = isPlaying ? 'pause' : 'play_arrow';
    ipcRenderer.send('media-control', 'toggle');
});

document.getElementById('nextBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    currentPosition = 0;
    updateProgressUI();
    ipcRenderer.send('media-control', 'next');
});

card.addEventListener('dblclick', () => {
    ipcRenderer.send('open-editor', 'music');
});