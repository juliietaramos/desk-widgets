const widgetStyles = require('./styles');
const { execFile } = require('child_process');
const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

const configPath = path.join(app.getPath('userData'), 'widget-config.json');

const defaultConfig = {
    lang: 'es',
    openAtLogin: false,
    widgets: {
        calendar: {
            enabled: true,
            style: 'minimal',
            bgColor1: '#fce4ec',
            bgColor2: '#e1f5fe',
            accentColor: '#ad1457',
            textColor: '#2c2c2c',
            fontFamily: "'Segoe UI', sans-serif",
            scale: 1,
            x: 100,
            y: 100,
            locked: true
        },
        clock: {
            enabled: true,
            style: 'minimal',
            bgColor1: '#fce4ec',
            bgColor2: '#e1f5fe',
            accentColor: '#ad1457',
            textColor: '#2c2c2c',
            fontFamily: "'Segoe UI', sans-serif",
            scale: 1,
            x: 500,
            y: 100,
            locked: true
        },
        pomodoro: {
            enabled: true,
            style: 'minimal',
            bgColor1: '#e6a5a1',
            bgColor2: '#dfa09c',
            accentColor: '#b56561',
            textColor: '#ffffff',
            fontFamily: "'Segoe UI', sans-serif",
            scale: 1,
            x: 860,
            y: 100,
            locked: true,
            focusMinutes: 25,
            shortBreakMinutes: 5,
            longBreakMinutes: 15,
            cyclesBeforeLong: 4,
            tasks: []
        },
        music: {
            enabled: true,
            style: 'minimal',
            bgColor1: '#fce4ec',
            bgColor2: '#e1f5fe',
            accentColor: '#ad1457',
            textColor: '#2c2c2c',
            fontFamily: "'Segoe UI', sans-serif",
            scale: 1,
            x: 100,
            y: 320,
            locked: true
        }
    }
};

const widgetSpecs = {
    calendar: {
        file: path.join(__dirname, 'widgets', 'calendar', 'calendar.html'),
        baseWidth: 380,
        baseHeight: 195
    },
    clock: {
        file: path.join(__dirname, 'widgets', 'clock', 'clock.html'),
        baseWidth: 326,
        baseHeight: 166
    },
    pomodoro: {
        file: path.join(__dirname, 'widgets', 'pomodoro', 'pomodoro.html'),
        baseWidth: 326,
        baseHeight: 332
    },
    music: {
        file: path.join(__dirname, 'widgets', 'music', 'music.html'),
        baseWidth: 380,
        baseHeight: 140
    }
};

const widgetTypes = Object.keys(widgetSpecs);

function getTasksExtraHeight(type, cfg) {
    if (type !== 'pomodoro') return 0;
    const count = Array.isArray(cfg.tasks) ? cfg.tasks.length : 0;
    const visibleRows = Math.min(count, 4);
    return 58 + visibleRows * 30;
}

function getEffectiveDimensions(type, cfg) {
    const spec = widgetSpecs[type];
    const styleMeta = widgetStyles[cfg.style] || widgetStyles.minimal;
    const tasksExtra = getTasksExtraHeight(type, cfg);
    const customSize = styleMeta.sizeByWidget?.[type];
    if (customSize) {
        return {
            width: Math.round(customSize.width * cfg.scale),
            height: Math.round((customSize.height + tasksExtra) * cfg.scale)
        };
    }
    const extraH = (styleMeta.extraHeightByWidget?.[type] ?? styleMeta.extraHeight) || 0;
    return {
        width: Math.round(spec.baseWidth * cfg.scale),
        height: Math.round((spec.baseHeight + extraH + tasksExtra) * cfg.scale)
    };
}

function sanitizeWidgetConfig(type, raw = {}) {
    const merged = { ...defaultConfig.widgets[type], ...raw };
    if (!widgetStyles[merged.style]) {
        merged.style = 'minimal';
    }
    return merged;
}

function loadConfig() {
    try {
        if (fs.existsSync(configPath)) {
            const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
            if (!parsed.widgets) {
                const { lang, ...legacyCalendar } = parsed;
                const widgets = {};
                for (const type of widgetTypes) {
                    widgets[type] = sanitizeWidgetConfig(type, type === 'calendar' ? legacyCalendar : {});
                }
                return { lang: lang || 'es', openAtLogin: Boolean(parsed.openAtLogin), widgets };
            }

            const widgets = {};
            for (const type of widgetTypes) {
                widgets[type] = sanitizeWidgetConfig(type, parsed.widgets[type]);
            }
            return { lang: parsed.lang || 'es', openAtLogin: Boolean(parsed.openAtLogin), widgets };
        }
    } catch (e) { }
    return JSON.parse(JSON.stringify(defaultConfig));
}

function applyAutoStartSetting(openAtLogin) {
    if (app.isPackaged) {
        app.setLoginItemSettings({
            openAtLogin: Boolean(openAtLogin),
            path: process.execPath
        });
    }
}

function saveConfig(newConfig) {
    fs.writeFileSync(configPath, JSON.stringify(newConfig, null, 2));
}

const widgetWindows = Object.fromEntries(widgetTypes.map(t => [t, null]));
const widgetCssKeys = Object.fromEntries(widgetTypes.map(t => [t, null]));
let editorWin = null;
let editorCssKey = null;
let tray = null;

async function injectThemeCSS(win, cfg, targetKey) {
    if (!win || win.isDestroyed()) return;
    const isEditor = targetKey === 'editor';

    const css = isEditor
        ? `:root {
        --preview-bg-1: ${cfg.bgColor1} !important;
        --preview-bg-2: ${cfg.bgColor2} !important;
        --preview-accent: ${cfg.accentColor} !important;
        --preview-text: ${cfg.textColor} !important;
        --preview-font: ${cfg.fontFamily} !important;
        --preview-scale: ${(cfg.scale || 1) * 0.85} !important;
    }`
        : `:root {
        --bg-color-1: ${cfg.bgColor1} !important;
        --bg-color-2: ${cfg.bgColor2} !important;
        --accent-color: ${cfg.accentColor} !important;
        --text-color: ${cfg.textColor} !important;
        --font-family: ${cfg.fontFamily} !important;
        --widget-scale: ${cfg.scale || 1} !important;
    }`;

    const prevKey = isEditor ? editorCssKey : widgetCssKeys[targetKey];
    const newKey = await win.webContents.insertCSS(css, { cssOrigin: 'user' });

    if (isEditor) editorCssKey = newKey;
    else widgetCssKeys[targetKey] = newKey;

    if (prevKey) {
        win.webContents.removeInsertedCSS(prevKey).catch(() => { });
    }
}

function createWidgetWindow(type) {
    if (widgetWindows[type] && !widgetWindows[type].isDestroyed()) return;

    const fullCfg = loadConfig();
    const cfg = fullCfg.widgets[type];
    const spec = widgetSpecs[type];
    if (!cfg || !cfg.enabled || !spec) return;

    const { width, height } = getEffectiveDimensions(type, cfg);

    const win = new BrowserWindow({
        width,
        height,
        x: cfg.x,
        y: cfg.y,
        type: 'toolbar',
        frame: false,
        transparent: true,
        resizable: false,
        minimizable: false,
        skipTaskbar: true,
        hasShadow: false,
        alwaysOnTop: false,
        focusable: type === 'pomodoro' || !cfg.locked,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    widgetWindows[type] = win;
    win.loadFile(spec.file);

    win.webContents.on('did-finish-load', () => {
        const latest = loadConfig();
        win.webContents.send('apply-config', { lang: latest.lang, config: latest.widgets[type] });
        injectThemeCSS(win, latest.widgets[type], type);
    });

    win.on('moved', () => {
        if (!win || win.isDestroyed()) return;
        const [x, y] = win.getPosition();
        const current = loadConfig();
        current.widgets[type].x = x;
        current.widgets[type].y = y;
        saveConfig(current);
    });

    win.on('closed', () => {
        widgetWindows[type] = null;
        widgetCssKeys[type] = null;
    });
}

function syncWidgetWindow(type, fullCfg) {
    const cfg = fullCfg.widgets[type];
    const win = widgetWindows[type];

    if (!cfg.enabled) {
        if (win && !win.isDestroyed()) win.close();
        return;
    }

    if (!win || win.isDestroyed()) {
        createWidgetWindow(type);
    } else {
        const { width, height } = getEffectiveDimensions(type, cfg);
        win.setFocusable(type === 'pomodoro' || !cfg.locked);
        win.setSize(width, height);
        win.webContents.send('apply-config', { lang: fullCfg.lang, config: cfg });
        injectThemeCSS(win, cfg, type);
    }
}

let pendingEditorTab = 'calendar';

function createEditorWindow(initialTab = 'calendar') {
    pendingEditorTab = initialTab;

    if (editorWin && !editorWin.isDestroyed()) {
        editorWin.focus();
        editorWin.webContents.send('select-tab', initialTab);
        return;
    }

    editorWin = new BrowserWindow({
        icon: path.join(__dirname, 'assets', 'icon.png'),
        width: 750,
        height: 630,
        title: 'Personalizar Widgets',
        autoHideMenuBar: true,
        resizable: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    editorWin.loadFile('editor.html');

    editorWin.on('closed', () => {
        editorWin = null;
        editorCssKey = null;
    });
}

function createTray() {
    const iconPath = path.join(__dirname, 'assets', 'icon.png');
    const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });

    tray = new Tray(icon);
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Configurar Widgets...', click: () => createEditorWindow('calendar') },
        { type: 'separator' },
        { label: 'Cerrar Desk Widgets', click: () => app.quit() }
    ]);
    tray.setToolTip('Desk Widgets');
    tray.setContextMenu(contextMenu);
    tray.on('click', () => createEditorWindow('calendar'));
}

ipcMain.on('open-editor', (event, widgetType) => createEditorWindow(widgetType || 'calendar'));

ipcMain.on('preview-theme', (event, cfg) => {
    injectThemeCSS(editorWin, cfg, 'editor');
});

ipcMain.on('toggle-auto-start', (event, openAtLogin) => {
    const current = loadConfig();
    current.openAtLogin = Boolean(openAtLogin);
    saveConfig(current);
    applyAutoStartSetting(current.openAtLogin);
});

ipcMain.on('toggle-widget-enabled', (event, { type, enabled }) => {
    const current = loadConfig();
    current.widgets[type].enabled = enabled;
    saveConfig(current);
    syncWidgetWindow(type, current);
});

ipcMain.on('toggle-lock', (event, { type, locked }) => {
    const current = loadConfig();
    current.widgets[type].locked = locked;
    saveConfig(current);

    const win = widgetWindows[type];
    if (win && !win.isDestroyed()) {
        win.setFocusable(type === 'pomodoro' || !locked);
        win.webContents.send('apply-config', { lang: current.lang, config: current.widgets[type] });
    }
});

ipcMain.on('update-pomodoro-tasks', (event, tasks) => {
    const current = loadConfig();
    current.widgets.pomodoro.tasks = Array.isArray(tasks) ? tasks : [];
    saveConfig(current);

    const win = widgetWindows.pomodoro;
    if (win && !win.isDestroyed()) {
        const { width, height } = getEffectiveDimensions('pomodoro', current.widgets.pomodoro);
        win.setSize(width, height);
    }
});

ipcMain.on('save-widget-config', (event, { type, lang, widgetCfg }) => {
    const current = loadConfig();
    current.lang = lang;
    current.widgets[type] = sanitizeWidgetConfig(type, {
        ...current.widgets[type],
        ...widgetCfg,
        locked: true
    });
    saveConfig(current);

    widgetTypes.forEach(t => syncWidgetWindow(t, current));
});

app.whenReady().then(() => {
    const cfg = loadConfig();
    applyAutoStartSetting(cfg.openAtLogin);
    widgetTypes.forEach(t => createWidgetWindow(t));
    createTray();
    startMediaPolling();
});

app.on('window-all-closed', (e) => {
    e.preventDefault();
});

ipcMain.on('editor-ready', (event, requestedTab) => {
    const fullCfg = loadConfig();
    const tab = requestedTab || pendingEditorTab || 'calendar';
    event.sender.send('load-editor-config', { fullCfg, activeTab: tab });
    if (editorWin && !editorWin.isDestroyed()) {
        injectThemeCSS(editorWin, fullCfg.widgets[tab], 'editor');
    }
});

const mediaHelperPath = app.isPackaged
    ? path.join(process.resourcesPath, 'app.asar.unpacked', 'media-helper.ps1')
    : path.join(__dirname, 'media-helper.ps1');
let isPollingMedia = false;

function runMediaHelper(action = 'get') {
    return new Promise((resolve) => {
        execFile(
            'powershell.exe',
            ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', mediaHelperPath, '-Action', action],
            { windowsHide: true, maxBuffer: 1024 * 1024 * 5 },
            (err, stdout) => {
                if (err || !stdout) return resolve(null);
                try {
                    resolve(JSON.parse(stdout.trim()));
                } catch {
                    resolve(null);
                }
            }
        );
    });
}

function startMediaPolling() {
    setInterval(async () => {
        const win = widgetWindows.music;
        if (!win || win.isDestroyed() || isPollingMedia) return;
        isPollingMedia = true;
        const data = await runMediaHelper('get');
        isPollingMedia = false;
        if (win && !win.isDestroyed()) {
            win.webContents.send('media-update', data);
        }
    }, 1500);
}

ipcMain.on('media-control', async (event, action) => {
    await runMediaHelper(action);
    const data = await runMediaHelper('get');
    const win = widgetWindows.music;
    if (win && !win.isDestroyed()) {
        win.webContents.send('media-update', data);
    }
});