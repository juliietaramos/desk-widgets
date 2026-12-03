const { ipcRenderer } = require('electron');
const translations = require('./i18n');
const widgetStyles = require('./styles');

const styleInputs = ['bgColor1', 'bgColor2', 'accentColor', 'textColor', 'fontFamily', 'scale']; const pomoInputs = ['focusMinutes', 'shortBreakMinutes', 'longBreakMinutes', 'cyclesBeforeLong'];

let fullConfig = null;
let activeTab = 'calendar';
let currentLang = 'es';

const $ = (id) => document.getElementById(id);

function setText(id, value) {
    const el = $(id);
    if (el && value !== undefined) el.textContent = value;
}

function populateStyleOptions() {
    const t = translations[currentLang] || translations.es;
    const select = $('widgetStyle');
    if (!select) return;

    select.innerHTML = Object.entries(widgetStyles)
        .map(([key, meta]) => `<option value="${key}">${t[meta.labelKey] || meta.fallback}</option>`)
        .join('');
}

function syncStyleSelect(styleValue) {
    const select = $('widgetStyle');
    if (!select) return;
    select.value = styleValue || 'minimal';
    if (!select.value) select.value = 'minimal';
}

function updatePomoPreviewText() {
    const t = translations[currentLang] || translations.es;
    const mins = String(parseInt($('focusMinutes')?.value, 10) || 25).padStart(2, '0');
    const cycles = parseInt($('cyclesBeforeLong')?.value, 10) || 4;
    setText('p-pomo-m1', mins[0]);
    setText('p-pomo-m2', mins[1]);
    setText('p-pomo-s1', '0');
    setText('p-pomo-s2', '0');
    setText('p-pomo-round', `${t.pomoRound || 'Ronda'} 1 / ${cycles}`);
}

function updateLockButton() {
    if (!fullConfig || !fullConfig.widgets?.[activeTab]) return;
    const t = translations[currentLang] || translations.es;
    const isLocked = fullConfig.widgets[activeTab].locked;
    const btn = $('lockToggleBtn');

    setText('lock-icon', isLocked ? 'lock_open' : 'lock');
    setText('lock-text', isLocked ? t.unlockBtn : t.lockBtn);
    btn?.classList.toggle('unlocked-mode', !isLocked);
}

function getCurrentFormValues() {
    const base = {
        enabled: $('enabledToggle')?.checked ?? true,
        style: $('widgetStyle')?.value || 'minimal',
        bgColor1: $('bgColor1')?.value || '#fce4ec',
        bgColor2: $('bgColor2')?.value || '#e1f5fe',
        accentColor: $('accentColor')?.value || '#ad1457',
        textColor: $('textColor')?.value || '#2c2c2c',
        fontFamily: $('fontFamily')?.value || "'Segoe UI', sans-serif",
        scale: parseFloat($('scale')?.value) || 1
    };

    if (activeTab === 'pomodoro') {
        base.focusMinutes = Math.max(1, parseInt($('focusMinutes')?.value, 10) || 25);
        base.shortBreakMinutes = Math.max(1, parseInt($('shortBreakMinutes')?.value, 10) || 5);
        base.longBreakMinutes = Math.max(1, parseInt($('longBreakMinutes')?.value, 10) || 15);
        base.cyclesBeforeLong = Math.max(1, parseInt($('cyclesBeforeLong')?.value, 10) || 4);
    }

    return base;
}

function notifyPreviewChange() {
    const values = getCurrentFormValues();
    setText('scale-val', Math.round(values.scale * 100) + '%');

    if (fullConfig?.widgets?.[activeTab]) {
        fullConfig.widgets[activeTab] = { ...fullConfig.widgets[activeTab], ...values };
    }

    const previewEl = $(`preview-${activeTab}`);
    if (previewEl) {
        previewEl.dataset.style = values.style;
    }

    ipcRenderer.send('preview-theme', values);
}

function switchTab(tabName) {
    activeTab = tabName;

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    $('preview-calendar')?.classList.toggle('hidden', tabName !== 'calendar');
    $('preview-clock')?.classList.toggle('hidden', tabName !== 'clock');
    $('preview-pomodoro')?.classList.toggle('hidden', tabName !== 'pomodoro');
    $('pomodoro-settings')?.classList.toggle('hidden', tabName !== 'pomodoro');
    $('preview-music')?.classList.toggle('hidden', tabName !== 'music');

    populateStyleOptions();

    if (!fullConfig?.widgets?.[tabName]) return;

    const wCfg = fullConfig.widgets[tabName];

    if (tabName === 'pomodoro') {
        pomoInputs.forEach(id => {
            if ($(id) && wCfg[id] !== undefined) $(id).value = wCfg[id];
        });
        updatePomoPreviewText();
    }

    if ($('enabledToggle')) $('enabledToggle').checked = wCfg.enabled;
    syncStyleSelect(wCfg.style);

    styleInputs.forEach(id => {
        if (id !== 'widgetStyle' && $(id) && wCfg[id] !== undefined) {
            $(id).value = wCfg[id];
        }
    });

    updateLockButton();
    notifyPreviewChange();
}

function applyLanguage() {
    const t = translations[currentLang] || translations.es;

    setText('lang-label', currentLang === 'es' ? 'ES' : 'EN');
    setText('editor-title', t.editorTitle);
    setText('tab-calendar', t.tabCalendar);
    setText('tab-clock', t.tabClock);
    setText('tab-pomodoro', t.tabPomodoro);
    setText('tab-music', t.tabMusic);
    setText('lbl-enable', t.enableWidget);
    setText('lbl-style', t.styleLabel);
    setText('lbl-bg1', t.bgColor1);
    setText('lbl-bg2', t.bgColor2);
    setText('lbl-accent', t.accentColor);
    setText('lbl-text', t.textColor);
    setText('lbl-font', t.fontFamily);
    setText('opt-modern', t.fontModern);
    setText('opt-editorial', t.fontEditorial);
    setText('opt-mono', t.fontMono);
    setText('opt-rounded', t.fontRounded);
    setText('lbl-size', t.sizeLabel);
    setText('save-text', t.saveBtn);
    setText('lbl-focus-min', t.lblFocusMin);
    setText('lbl-short-min', t.lblShortMin);
    setText('lbl-long-min', t.lblLongMin);
    setText('lbl-cycles', t.lblCycles);
    setText('p-pomo-focus', t.pomoFocus);
    setText('p-pomo-short', t.pomoShort);
    setText('p-pomo-long', t.pomoLong);
    setText('p-pomo-start', t.pomoStart);
    setText('opt-retro', t.fontRetro);
    setText('lbl-autostart', t.autoStartLabel);

    if (t.months) setText('p-month', t.months[11]);
    if (t.weekdays) setText('p-weekday', t.weekdays[2]);
    setText('p-title', t.previewTitle);
    setText('p-desc', t.previewDesc);
    if (t.shortWeekdays) setText('p-clock-date', `${t.shortWeekdays[0]} 22`);
    if ($('hint-text') && t.hintHtml) $('hint-text').innerHTML = t.hintHtml;

    populateStyleOptions();
    if (fullConfig?.widgets?.[activeTab]) {
        syncStyleSelect(fullConfig.widgets[activeTab].style);
    }
    updateLockButton();
    updatePomoPreviewText();
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

$('langBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'es' ? 'en' : 'es';
    applyLanguage();
});

$('enabledToggle')?.addEventListener('change', (e) => {
    const enabled = e.target.checked;
    if (fullConfig?.widgets?.[activeTab]) fullConfig.widgets[activeTab].enabled = enabled;
    ipcRenderer.send('toggle-widget-enabled', { type: activeTab, enabled });
});

$('autoStartToggle')?.addEventListener('change', (e) => {
    const openAtLogin = e.target.checked;
    if (fullConfig) fullConfig.openAtLogin = openAtLogin;
    ipcRenderer.send('toggle-auto-start', openAtLogin);
});

styleInputs.forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', notifyPreviewChange);
    el.addEventListener('change', notifyPreviewChange);
});

$('widgetStyle')?.addEventListener('change', (e) => {
    const selectedStyle = e.target.value;
    const palette = widgetStyles[selectedStyle]?.defaultColors;
    if (palette) {
        if ($('bgColor1')) $('bgColor1').value = palette.bgColor1;
        if ($('bgColor2')) $('bgColor2').value = palette.bgColor2;
        if ($('accentColor')) $('accentColor').value = palette.accentColor;
        if ($('textColor')) $('textColor').value = palette.textColor;
    }
    notifyPreviewChange();
});

pomoInputs.forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
        updatePomoPreviewText();
        notifyPreviewChange();
    });
    el.addEventListener('change', () => {
        updatePomoPreviewText();
        notifyPreviewChange();
    });
});

$('lockToggleBtn')?.addEventListener('click', () => {
    if (!fullConfig?.widgets?.[activeTab]) return;
    const nextLocked = !fullConfig.widgets[activeTab].locked;
    fullConfig.widgets[activeTab].locked = nextLocked;
    updateLockButton();
    ipcRenderer.send('toggle-lock', { type: activeTab, locked: nextLocked });
});

$('saveBtn')?.addEventListener('click', () => {
    const values = getCurrentFormValues();
    if (fullConfig?.widgets?.[activeTab]) {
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
    if ($('autoStartToggle')) $('autoStartToggle').checked = Boolean(fullCfg.openAtLogin);
    applyLanguage();
    switchTab(initialTab || 'calendar');
});

ipcRenderer.on('select-tab', (event, tabName) => {
    switchTab(tabName);
});

ipcRenderer.send('editor-ready');