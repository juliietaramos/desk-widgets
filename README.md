# Desk Widgets

[English](README.md) | [Español](README.es.md)

A modular suite of customizable desktop widgets built with **Electron**, **HTML5**, **CSS3**, and vanilla **JavaScript**. It allows placing floating, transparent widgets on the desktop and configuring each one independently from a centralized visual editor.

---

## Included Widgets

- **Calendar (`widgets/calendar`):** Displays the month, year, day number, weekday, and full monthly grid with the current day highlighted.
- **Clock (`widgets/clock`):** Real-time digital clock with an abbreviated date header.
- **Pomodoro (`widgets/pomodoro`):** Countdown timer featuring _Pomodoro_, _Short Break_, and _Long Break_ modes, dynamic progress bar, configurable round counter before a long break, an integrated persistent task list (with automatic dynamic window height), and a synthesized sound alert via the Web Audio API.
- **Music (`widgets/music`):** Compact media player synced with active Windows media sessions through PowerShell (`media-helper.ps1`), displaying track title, artist, album art/icon, progress bar, and playback controls (_Previous_, _Play/Pause_, _Next_).

---

## Visual Themes (`themes/`)

The architecture separates widget structure from visual identity using modular stylesheets, default color palettes, and per-theme dynamic window sizing defined in `styles.js`:

- **Minimal (`themes/minimal.css`):** Soft rounded cards with pastel gradients and subtle drop shadows.
- **Kawaii Retro (`themes/kawaii.css`):** _Cyber-Kawaii_ retro window aesthetic featuring a custom top bar (`♥`), crisp borders, hard offset shadows, decorative sparkles, and a high-contrast dark palette with neon accents.
- **Executive Flip (`themes/flip.css`):** Inspired by mechanical split-flap clocks and boards set in dark rack-style housings, featuring hinged flip cards for digits, weekday headers, and horizontal layouts for Music and Pomodoro.
- **Retro 90s / OS Classic (`themes/retro90s.css`):** Classic Windows 98 and Winamp aesthetic with 3D beveled borders, striped title bars, recessed LCD screens (`inset`), keypad-style calendar grid, and a tabbed dialog with a segmented block progress bar for Pomodoro.

_(Selecting any theme in the editor automatically applies its default color palette and optimal window dimensions, while still allowing individual color and font customization.)_

---

## Key Features

- **Centralized Tabbed Editor:** Live preview interface to toggle widgets on/off, switch visual themes, customize background, accent, and text colors, and adjust typography and scale (`80%` to `135%`).
- **Free Positioning & Lock Toggle:** Unlock any widget to drag it anywhere on screen and lock it back to prevent accidental movement, keeping widgets on the desktop without cluttering the taskbar or `Alt + Tab`.
- **Launch at Windows Startup:** Built-in toggle (`Launch at startup`) in the editor to automatically start your widgets when signing in to Windows.
- **Quick Access:** Double-clicking any active desktop widget (or clicking the Pomodoro settings icon / system tray icon) opens the editor directly on the corresponding tab.
- **Internationalization (`i18n.js`):** Full **English (`EN`)** and **Spanish (`ES`)** support applied in real time across the editor and all active widgets.
- **Automatic Persistence:** Visual settings, Pomodoro tasks and intervals, startup preferences, and screen coordinates (`x`, `y`) for each widget are automatically saved to `widget-config.json` in the system's user data directory.

---

## Project Structure

```text
desk-widgets/
├── assets/
│   └── icon.png
├── themes/
│   ├── flip.css
│   ├── kawaii.css
│   ├── minimal.css
│   └── retro90s.css
├── widgets/
│   ├── calendar/
│   │   ├── calendar.html
│   │   ├── calendar.css
│   │   └── calendar.js
│   ├── clock/
│   │   ├── clock.html
│   │   ├── clock.css
│   │   └── clock.js
│   ├── music/
│   │   ├── music.html
│   │   ├── music.css
│   │   └── music.js
│   └── pomodoro/
│       ├── pomodoro.html
│       ├── pomodoro.css
│       └── pomodoro.js
├── editor.html
├── editor.css
├── editor.js
├── i18n.js
├── main.js
├── media-helper.ps1
├── package.json
├── styles.js
├── README.md
└── README.es.md
```

---

## Installation & Usage

### Option 1: Windows Executable (`.exe`)

Download the installer (`Desk Widgets Setup 1.0.0.exe`) or the portable version (`Desk Widgets 1.0.0.exe`) from the repository's [Releases](https://github.com/juliietaramos/desk-widgets/releases) page and run it directly on Windows.

### Option 2: Run or Build from Source

1. **Clone the repository:**

   ```bash
   git clone [https://github.com/juliietaramos/desk-widgets.git](https://github.com/juliietaramos/desk-widgets.git)
   cd desk-widgets
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Run in development mode:**

   ```bash
   npm start
   ```

4. **Build Windows installer and portable (`.exe`):**

   ```bash
   npm run dist
   ```

   Compiled executables will be generated inside the `dist/` directory.

---

## Tech Stack

- [Electron](https://www.electronjs.org/) — Frameless transparent window management, System Tray integration, startup login settings (`setLoginItemSettings`), and inter-process communication (`ipcMain` / `ipcRenderer`).
- [electron-builder](https://www.electron.build/) — Packaging for Windows NSIS installer and portable executable.
- **HTML5 / CSS3** — Dynamic CSS variable injection (`insertCSS`), CSS Grid, and modular live theming without window reloads.
- **JavaScript (ES6+)** — Timer state machine, persistent task list, calendar rendering, internationalization, and Web Audio API synthesis.
- [Google Material Symbols](https://fonts.google.com/icons) — Control and tab iconography.

---

## Author

Developed by Julieta Ramos.