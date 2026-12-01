const { ipcRenderer } = require('electron');
const translations = require('./i18n');

const inputs = ['bgColor1', 'bgColor2', 'accentColor', 'textColor', 'fontFamily', 'scale'];
let isLocked = true;
let currentLang = 'es';

function applyLanguage() {
    const t = translations[currentLang] || translations.es;

    document.getElementById('langBtn').textContent = currentLang === 'es' ? '🌐 ES' : '🌐 EN';
    document.getElementById('editor-title').textContent = t.editorTitle;
    document.getElementById('lbl-bg1').textContent = t.bgColor1;
    document.getElementById('lbl-bg2').textContent = t.bgColor2;
    document.getElementById('lbl-accent').textContent = t.accentColor;
    document.getElementById('lbl-text').textContent = t.textColor;
    document.getElementById('lbl-font').textContent = t.fontFamily;
    document.getElementById('opt-modern').textContent = t.fontModern;
    document.getElementById('opt-editorial').textContent = t.fontEditorial;
    document.getElementById('opt-mono').textContent = t.fontMono;
    document.getElementById('opt-rounded').textContent = t.fontRounded;
    document.getElementById('lbl-size').textContent = t.sizeLabel;
    document.getElementById('saveBtn').textContent = t.saveBtn;

    document.getElementById('p-month').textContent = t.months[11];
    document.getElementById('p-weekday').textContent = t.weekdays[2];
    document.getElementById('p-title').textContent = t.previewTitle;
    document.getElementById('p-desc').textContent = t.previewDesc;
    document.getElementById('hint-text').innerHTML = t.hintHtml;

    document.getElementById('lang-label').textContent = currentLang === 'es' ? 'ES' : 'EN';
    document.getElementById('save-text').textContent = t.saveBtn;

    updateLockButton();
}

function updateLockButton() {
    const t = translations[currentLang] || translations.es;
    const btn = document.getElementById('lockToggleBtn');
    document.getElementById('lock-icon').textContent = isLocked ? 'lock_open' : 'lock';
    document.getElementById('lock-text').textContent = isLocked ? t.unlockBtn : t.lockBtn;
    btn.classList.toggle('unlocked-mode', !isLocked);
}

function getFormValues() {
    return {
        lang: currentLang,
        bgColor1: document.getElementById('bgColor1').value,
        bgColor2: document.getElementById('bgColor2').value,
        accentColor: document.getElementById('accentColor').value,
        textColor: document.getElementById('textColor').value,
        fontFamily: document.getElementById('fontFamily').value,
        scale: parseFloat(document.getElementById('scale').value)
    };
}

function notifyPreviewChange() {
    const values = getFormValues();
    document.getElementById('scale-val').textContent = Math.round(values.scale * 100) + '%';
    ipcRenderer.send('preview-theme', values);
}

document.getElementById('langBtn').addEventListener('click', () => {
    currentLang = currentLang === 'es' ? 'en' : 'es';
    applyLanguage();
});

inputs.forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', notifyPreviewChange);
    el.addEventListener('change', notifyPreviewChange);
});

document.getElementById('lockToggleBtn').addEventListener('click', () => {
    isLocked = !isLocked;
    updateLockButton();
    ipcRenderer.send('toggle-lock', isLocked);
});

ipcRenderer.on('lock-state-changed', (event, locked) => {
    isLocked = locked;
    updateLockButton();
});

ipcRenderer.on('load-editor-config', (event, cfg) => {
    inputs.forEach(id => {
        if (cfg[id] !== undefined) document.getElementById(id).value = cfg[id];
    });
    currentLang = cfg.lang || 'es';
    isLocked = cfg.locked !== undefined ? cfg.locked : true;
    applyLanguage();
    notifyPreviewChange();
});

document.getElementById('saveBtn').addEventListener('click', () => {
    ipcRenderer.send('save-and-anchor', getFormValues());
});

applyLanguage();