const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

const configPath = path.join(app.getPath('userData'), 'widget-config.json');

const defaultConfig = {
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
    });

    editorWin.on('closed', () => {
        editorWin = null;
    });
}

function createTray() {
    const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><rect width="16" height="16" rx="4" fill="#ad1457"/><rect x="3" y="5" width="10" height="8" rx="1.5" fill="#fff"/></svg>`;
    const icon = nativeImage.createFromDataURL('data:image/svg+xml;base64,' + Buffer.from(svgIcon).toString('base64'));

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