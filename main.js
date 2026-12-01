const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

const configPath = path.join(app.getPath('userData'), 'widget-config.json');

const defaultConfig = {
    lang: 'es',
    bgColor1: '#fce4ec',
    bgColor2: '#e1f5fe',
    accentColor: '#ad1457',
    textColor: '#2c2c2c',
    fontFamily: "'Segoe UI', sans-serif",
    scale: 1,
    x: 100,
    y: 100,
    locked: true
};

function loadConfig() {
    try {
        if (fs.existsSync(configPath)) {
            return { ...defaultConfig, ...JSON.parse(fs.readFileSync(configPath, 'utf8')) };
        }
    } catch (e) { }
    return defaultConfig;
}

function saveConfig(newConfig) {
    fs.writeFileSync(configPath, JSON.stringify(newConfig, null, 2));
}

let widgetWin = null;
let editorWin = null;
let tray = null;

function createWidgetWindow() {
    const cfg = loadConfig();
    const width = Math.round(380 * cfg.scale);
    const height = Math.round(195 * cfg.scale);

    widgetWin = new BrowserWindow({
        width,
        height,
        x: cfg.x,
        y: cfg.y,
        frame: false,
        transparent: true,
        resizable: false,
        skipTaskbar: true,
        hasShadow: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    widgetWin.loadFile('index.html');

    widgetWin.webContents.on('did-finish-load', () => {
        widgetWin.webContents.send('apply-config', cfg);
        injectThemeCSS(widgetWin, cfg, false);
    });

    widgetWin.on('moved', () => {
        if (!widgetWin) return;
        const [x, y] = widgetWin.getPosition();
        const current = loadConfig();
        saveConfig({ ...current, x, y });
    });
}

function createEditorWindow() {
    if (editorWin) {
        editorWin.focus();
        return;
    }

    editorWin = new BrowserWindow({
        icon: path.join(__dirname, 'assets', 'icon.png'),
        width: 720,
        height: 510,
        title: 'Personalizar Widget',
        autoHideMenuBar: true,
        resizable: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    editorWin.loadFile('editor.html');

    editorWin.webContents.on('did-finish-load', () => {
        editorWin.webContents.send('load-editor-config', loadConfig());
        injectThemeCSS(editorWin, loadConfig(), true);
    });

    editorWin.on('closed', () => {
        editorWin = null;
        editorCssKey = null; // Evita errores al volver a abrir el editor
    });
}

function createTray() {
    const iconPath = path.join(__dirname, 'assets', 'icon.png');
    const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });

    tray = new Tray(icon);
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Personalizar estilo...', click: () => createEditorWindow() },
        { type: 'separator' },
        { label: 'Cerrar Widget', click: () => app.quit() }
    ]);
    tray.setToolTip('Desk Widgets');
    tray.setContextMenu(contextMenu);
    tray.on('click', () => createEditorWindow());
}

ipcMain.on('open-editor', () => createEditorWindow());

// 1. Faltaba este listener para la vista previa en vivo del editor
ipcMain.on('preview-theme', (event, cfg) => {
    injectThemeCSS(editorWin, cfg, true);
});

ipcMain.on('toggle-lock', (event, shouldLock) => {
    const current = loadConfig();
    const updated = { ...current, locked: shouldLock };
    saveConfig(updated);

    if (widgetWin) {
        widgetWin.webContents.send('apply-config', updated);
    }
    if (editorWin) {
        editorWin.webContents.send('lock-state-changed', shouldLock);
    }
});

ipcMain.on('save-and-anchor', (event, newConfig) => {
    const current = loadConfig();
    const merged = { ...current, ...newConfig, locked: true };
    saveConfig(merged);

    if (widgetWin) {
        const width = Math.round(380 * merged.scale);
        const height = Math.round(195 * merged.scale);
        widgetWin.setSize(width, height);
        widgetWin.webContents.send('apply-config', merged);
        injectThemeCSS(widgetWin, merged, false); // 2. Faltaba inyectar el CSS nuevo al guardar
    }

    if (editorWin) editorWin.close();
});

app.whenReady().then(() => {
    createWidgetWindow();
    createTray();
});

app.on('window-all-closed', (e) => {
    e.preventDefault();
});

let widgetCssKey = null;
let editorCssKey = null;

async function injectThemeCSS(win, cfg, isEditor = false) {
    if (!win || win.isDestroyed()) return;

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

    const prevKey = isEditor ? editorCssKey : widgetCssKey;
    const newKey = await win.webContents.insertCSS(css, { cssOrigin: 'user' });

    if (isEditor) editorCssKey = newKey;
    else widgetCssKey = newKey;

    if (prevKey) {
        win.webContents.removeInsertedCSS(prevKey).catch(() => { });
    }
}