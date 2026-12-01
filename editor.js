const { ipcRenderer } = require('electron');

const inputs = ['bgColor1', 'bgColor2', 'accentColor', 'textColor', 'fontFamily', 'scale'];
let isLocked = true;

function updateLockButton() {
    const btn = document.getElementById('lockToggleBtn');
    if (isLocked) {
        btn.textContent = '🔓 Desbloquear para mover';
        btn.classList.remove('unlocked-mode');
    } else {
        btn.textContent = '🔒 Bloquear posición ahora';
        btn.classList.add('unlocked-mode');
    }
}

function updatePreview() {
    const bg1 = document.getElementById('bgColor1').value;
    const bg2 = document.getElementById('bgColor2').value;
    const accent = document.getElementById('accentColor').value;
    const text = document.getElementById('textColor').value;
    const font = document.getElementById('fontFamily').value;
    const scale = parseFloat(document.getElementById('scale').value);

    document.getElementById('scale-val').textContent = Math.round(scale * 100) + '%';

    const root = document.documentElement;
    root.style.setProperty('--preview-bg-1', bg1);
    root.style.setProperty('--preview-bg-2', bg2);
    root.style.setProperty('--preview-accent', accent);
    root.style.setProperty('--preview-text', text);
    root.style.setProperty('--preview-font', font);
    root.style.setProperty('--preview-scale', scale * 0.85);
}

inputs.forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', updatePreview);
    el.addEventListener('change', updatePreview);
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
        if (cfg[id] !== undefined) {
            document.getElementById(id).value = cfg[id];
        }
    });
    isLocked = cfg.locked !== undefined ? cfg.locked : true;
    updateLockButton();
    updatePreview();
});

document.getElementById('saveBtn').addEventListener('click', () => {
    const config = {};
    inputs.forEach(id => {
        config[id] = id === 'scale' ? parseFloat(document.getElementById(id).value) : document.getElementById(id).value;
    });
    ipcRenderer.send('save-and-anchor', config);
});

updatePreview();