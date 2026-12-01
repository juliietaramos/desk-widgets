const { ipcRenderer } = require('electron');
const translations = require('./i18n');

const styleInputs = ['bgColor1', 'bgColor2', 'accentColor', 'textColor', 'fontFamily', 'scale'];
let fullConfig = null;
let activeTab = 'calendar';
let currentLang = 'es';

function populateStyleOptions() {
    const t = translations[currentLang] || translations.es;
    const select = document.getElementById('widgetStyle');

    if (activeTab === 'calendar') {
        select.innerHTML = `<option value="classic">${t.styleClassic}</option>`;
    } else {
        select.innerHTML = `<option value="minimal">${t.styleMinimal}</option>`;
    }
}

function applyLanguage() {
    const t = translations[currentLang] || translations.es;

    document.getElementById('lang-label').textContent = currentLang === 'es' ? 'ES' : 'EN';
    document.getElementById('editor-title').textContent = t.editorTitle;
    document.getElementById('tab-calendar').textContent = t.tabCalendar;
    document.getElementById('tab-clock').textContent = t.tabClock;
    document.getElementById('lbl-enable').textContent = t.enableWidget;
    document.getElementById('lbl-style').textContent = t.styleLabel;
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
    document.getElementById('save-text').textContent = t.saveBtn;

    document.getElementById('p-month').textContent = t.months[11];
    document.getElementById('p-weekday').textContent = t.weekdays[2];
    document.getElementById('p-title').textContent = t.previewTitle;
    document.getElementById('p-desc').textContent = t.previewDesc;
    document.getElementById('p-clock-date').textContent = `${t.shortWeekdays[0]} 22`;
    document.getElementById('hint-text').innerHTML = t.hintHtml;

    populateStyleOptions();
    if (fullConfig) {
        document.getElementById('widgetStyle').value = fullConfig.widgets[activeTab].style;
    }
    updateLockButton();
}

function updateLockButton() {
    if (!fullConfig) return;
    const t = translations[currentLang] || translations.es;
    const isLocked = fullConfig.widgets[activeTab].locked;
    const btn = document.getElementById('lockToggleBtn');

    document.getElementById('lock-icon').textContent = isLocked ? 'lock_open' : 'lock';
    document.getElementById('lock-text').textContent = isLocked ? t.unlockBtn : t.lockBtn;
    btn.classList.toggle('unlocked-mode', !isLocked);
}

function switchTab(tabName) {
    activeTab = tabName;

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    document.getElementById('preview-calendar').classList.toggle('hidden', tabName !== 'calendar');
    document.getElementById('preview-clock').classList.toggle('hidden', tabName !== 'clock');

    if (!fullConfig) return;
    const wCfg = fullConfig.widgets[tabName];

    document.getElementById('enabledToggle').checked = wCfg.enabled;
    populateStyleOptions();
    document.getElementById('widgetStyle').value = wCfg.style;

    styleInputs.forEach(id => {
        if (wCfg[id] !== undefined) document.getElementById(id).value = wCfg[id];
    });

    updateLockButton();
    notifyPreviewChange();
}

function getCurrentFormValues() {
    return {
        enabled: document.getElementById('enabledToggle').checked,
        style: document.getElementById('widgetStyle').value,
        bgColor1: document.getElementById('bgColor1').value,
        bgColor2: document.getElementById('bgColor2').value,
        accentColor: document.getElementById('accentColor').value,
        textColor: document.getElementById('textColor').value,
        fontFamily: document.getElementById('fontFamily').value,
        scale: parseFloat(document.getElementById('scale').value)
    };
}

function notifyPreviewChange() {
    const values = getCurrentFormValues();
    document.getElementById('scale-val').textContent = Math.round(values.scale * 100) + '%';
    if (fullConfig) {
        fullConfig.widgets[activeTab] = { ...fullConfig.widgets[activeTab], ...values };
    }
    ipcRenderer.send('preview-theme', values);
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('langBtn').addEventListener('click', () => {
    currentLang = currentLang === 'es' ? 'en' : 'es';
    applyLanguage();
});

document.getElementById('enabledToggle').addEventListener('change', (e) => {
    const enabled = e.target.checked;
    if (fullConfig) fullConfig.widgets[activeTab].enabled = enabled;
    ipcRenderer.send('toggle-widget-enabled', { type: activeTab, enabled });
});

styleInputs.forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', notifyPreviewChange);
    el.addEventListener('change', notifyPreviewChange);
});

document.getElementById('lockToggleBtn').addEventListener('click', () => {
    if (!fullConfig) return;
    const nextLocked = !fullConfig.widgets[activeTab].locked;
    fullConfig.widgets[activeTab].locked = nextLocked;
    updateLockButton();
    ipcRenderer.send('toggle-lock', { type: activeTab, locked: nextLocked });
});

document.getElementById('saveBtn').addEventListener('click', () => {
    const values = getCurrentFormValues();
    if (fullConfig) {
        fullConfig.lang = currentLang;
        fullConfig.widgets[activeTab] = { ...fullConfig.widgets[activeTab], ...values, locked: true };
        updateLockButton();
    }
    ipcRenderer.send('save-widget-config', {
        type: activeTab,
        lang: currentLang,
        widgetCfg: values
    });
});

ipcRenderer.on('load-editor-config', (event, { fullCfg, activeTab: initialTab }) => {
    fullConfig = fullCfg;
    currentLang = fullCfg.lang || 'es';
    applyLanguage();
    switchTab(initialTab || 'calendar');
});

ipcRenderer.on('select-tab', (event, tabName) => {
    switchTab(tabName);
});