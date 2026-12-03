const { ipcRenderer } = require('electron');
const translations = require('../../i18n');

let currentLang = 'es';
const card = document.querySelector('.pomodoro-card');

let settings = {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    cyclesBeforeLong: 4
};

let currentMode = 'focus';
let completedFocusSessions = 0;
let totalSeconds = settings.focusMinutes * 60;
let remainingSeconds = totalSeconds;
let timerInterval = null;
let tasks = [];

function saveAndRenderTasks(notifyMain = true) {
    const section = document.getElementById('pomo-tasks-section');
    const list = document.getElementById('pomo-task-list');
    if (!section || !list) return;

    section.classList.toggle('has-tasks', tasks.length > 0);
    list.innerHTML = '';

    tasks.forEach((task) => {
        const li = document.createElement('li');
        li.className = 'pomo-task-item' + (task.done ? ' done' : '');

        const check = document.createElement('button');
        check.type = 'button';
        check.className = 'pomo-task-check';
        check.textContent = task.done ? '✓' : '';
        check.addEventListener('click', () => {
            task.done = !task.done;
            saveAndRenderTasks(true);
        });

        const label = document.createElement('span');
        label.className = 'pomo-task-text';
        label.textContent = task.text;
        label.addEventListener('click', () => {
            task.done = !task.done;
            saveAndRenderTasks(true);
        });

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'pomo-task-del';
        del.textContent = '×';
        del.addEventListener('click', () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveAndRenderTasks(true);
        });

        li.append(check, label, del);
        list.appendChild(li);
    });

    if (notifyMain) {
        ipcRenderer.send('update-pomodoro-tasks', tasks);
    }
}

function getDurationForMode(mode) {
    if (mode === 'short') return (settings.shortBreakMinutes || 5) * 60;
    if (mode === 'long') return (settings.longBreakMinutes || 15) * 60;
    return (settings.focusMinutes || 25) * 60;
}

function updateUI() {
    const t = translations[currentLang] || translations.es;

    document.getElementById('btn-mode-focus').textContent = t.pomoFocus;
    document.getElementById('btn-mode-short').textContent = t.pomoShort;
    document.getElementById('btn-mode-long').textContent = t.pomoLong;

    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === currentMode);
    });

    const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
    const secs = String(remainingSeconds % 60).padStart(2, '0');
    document.getElementById('timer-m1').textContent = mins[0];
    document.getElementById('timer-m2').textContent = mins[1];
    document.getElementById('timer-s1').textContent = secs[0];
    document.getElementById('timer-s2').textContent = secs[1];

    const maxCycles = settings.cyclesBeforeLong || 4;
    const currentRound = (completedFocusSessions % maxCycles) + 1;
    document.getElementById('cycle-indicator').textContent = `${t.pomoRound} ${currentRound} / ${maxCycles}`;

    document.getElementById('startPauseBtn').textContent = timerInterval ? t.pomoPause : t.pomoStart;

    const pct = totalSeconds > 0 ? (remainingSeconds / totalSeconds) * 100 : 0;
    document.getElementById('progress-fill').style.width = `${pct}%`;

    const taskInput = document.getElementById('pomo-task-input');
    if (taskInput && t.pomoTaskPlaceholder) {
        taskInput.placeholder = t.pomoTaskPlaceholder;
    }
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function setMode(mode, autoStart = false) {
    stopTimer();
    currentMode = mode;
    totalSeconds = getDurationForMode(mode);
    remainingSeconds = totalSeconds;
    updateUI();
    if (autoStart) startTimer();
}

function playBellSound() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        const notes = [
            { freq: 659.25, start: 0, duration: 1.2, gain: 0.22 },
            { freq: 987.77, start: 0.18, duration: 1.4, gain: 0.16 }
        ];

        notes.forEach(({ freq, start, duration, gain }) => {
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + start);

            gainNode.gain.setValueAtTime(0.0001, now + start);
            gainNode.gain.exponentialRampToValueAtTime(gain, now + start + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

            osc.connect(gainNode);
            gainNode.connect(ctx.destination);

            osc.start(now + start);
            osc.stop(now + start + duration);
        });
    } catch (e) {
    }
}

function advancePhase() {
    const maxCycles = settings.cyclesBeforeLong || 4;
    if (currentMode === 'focus') {
        completedFocusSessions += 1;
        const nextMode = completedFocusSessions % maxCycles === 0 ? 'long' : 'short';
        setMode(nextMode, false);
    } else {
        setMode('focus', false);
    }
}

function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        if (remainingSeconds > 0) {
            remainingSeconds -= 1;
            updateUI();
        } else {
            playBellSound();
            advancePhase();
        }
    }, 1000);
    updateUI();
}

document.getElementById('startPauseBtn').addEventListener('click', () => {
    if (timerInterval) {
        stopTimer();
        updateUI();
    } else {
        startTimer();
    }
});

document.getElementById('resetBtn').addEventListener('click', () => {
    setMode(currentMode, false);
});

document.getElementById('skipBtn').addEventListener('click', () => {
    advancePhase();
});

document.getElementById('settingsBtn').addEventListener('click', () => {
    ipcRenderer.send('open-editor', 'pomodoro');
});

document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode, false));
});

const taskForm = document.getElementById('pomo-task-form');
if (taskForm) {
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('pomo-task-input');
        const text = input.value.trim();
        if (!text) return;
        tasks.push({ id: Date.now(), text, done: false });
        input.value = '';
        saveAndRenderTasks(true);
    });
}

card.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, input, form, .pomo-tasks-section')) return;
    ipcRenderer.send('open-editor', 'pomodoro');
});

ipcRenderer.on('apply-config', (event, data) => {
    currentLang = data.lang || 'es';
    const cfg = data.config;

    const timesChanged =
        settings.focusMinutes !== cfg.focusMinutes ||
        settings.shortBreakMinutes !== cfg.shortBreakMinutes ||
        settings.longBreakMinutes !== cfg.longBreakMinutes;

    settings = {
        focusMinutes: cfg.focusMinutes || 25,
        shortBreakMinutes: cfg.shortBreakMinutes || 5,
        longBreakMinutes: cfg.longBreakMinutes || 15,
        cyclesBeforeLong: cfg.cyclesBeforeLong || 4
    };

    card.classList.toggle('unlocked', !cfg.locked);
    card.dataset.style = cfg.style || 'minimal';

    if (timesChanged && !timerInterval) {
        totalSeconds = getDurationForMode(currentMode);
        remainingSeconds = totalSeconds;
    }

    tasks = Array.isArray(cfg.tasks) ? cfg.tasks.map(t => ({ ...t })) : [];
    saveAndRenderTasks(false);

    updateUI();
});

updateUI();