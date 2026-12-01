# Desk Widgets

Suite modular de widgets minimalistas y personalizables para escritorio desarrollada con **Electron**, **HTML5**, **CSS3** y **JavaScript** puro. Permite colocar ventanas flotantes y transparentes en el escritorio y configurarlas de forma independiente desde un editor visual centralizado.

---

## Widgets incluidos

- **Calendario (`widgets/calendar`):** Muestra el mes, el número del día, el día de la semana y la grilla completa del mes actual con el día de hoy resaltado.
- **Hora (`widgets/clock`):** Reloj digital minimalista con actualización en tiempo real y fecha abreviada en la cabecera.
- **Pomodoro (`widgets/pomodoro`):** Temporizador de cuenta regresiva con modos *Pomodoro*, *Break corto* y *Break largo*, barra de progreso dinámica, contador de rondas configurables antes del descanso largo y alarma sonora sintetizada mediante Web Audio API.

---

## Características principales

- **Editor centralizado con pestañas:** Interfaz con vista previa en vivo para activar o desactivar cada widget, elegir estilos visuales, personalizar gradientes de fondo, colores de acento y texto, tipografía y escala (`80%` a `135%`).
- **Posicionamiento libre y bloqueo:** Cada widget puede desbloquearse para arrastrarlo a cualquier punto de la pantalla y volver a bloquearse para evitar movimientos accidentales.
- **Acceso rápido:** Doble clic sobre cualquier widget del escritorio (o clic en el ícono de ajustes del Pomodoro / bandeja del sistema) abre el editor directamente en la pestaña correspondiente.
- **Internacionalización (`i18n.js`):** Soporte completo en **Español (`ES`)** e **Inglés (`EN`)** aplicado en tiempo real tanto al editor como a todos los widgets activos.
- **Persistencia automática:** Las preferencias visuales, tiempos del Pomodoro y coordenadas (`x`, `y`) de cada widget se guardan automáticamente en `widget-config.json` dentro del directorio de datos de usuario del sistema.

---

## Estructura del proyecto

```text
desk-widgets/
├── assets/
│   └── icon.png
├── widgets/
│   ├── calendar/
│   │   ├── calendar.html
│   │   ├── calendar.css
│   │   └── calendar.js
│   ├── clock/
│   │   ├── clock.html
│   │   ├── clock.css
│   │   └── clock.js
│   └── pomodoro/
│       ├── pomodoro.html
│       ├── pomodoro.css
│       └── pomodoro.js
├── editor.html
├── editor.css
├── editor.js
├── i18n.js
├── main.js
├── package.json
└── README.md
```

---

## Instalación y ejecución

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/<juliietaramos>/desk-widgets.git
   cd desk-widgets
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Ejecutar la aplicación:**
   ```bash
   npm start
   ```

---

## Tecnologías utilizadas

- [Electron](https://www.electronjs.org/) — Gestión de ventanas transparentes sin marco, bandeja del sistema (*Tray*) y comunicación entre procesos (`ipcMain` / `ipcRenderer`).
- **HTML5 / CSS3** — Inyección dinámica de variables CSS (`insertCSS`) para tematización en tiempo real sin recargar ventanas.
- **JavaScript (ES6+)** — Lógica de temporizadores, renderizado de calendario, internacionalización y Web Audio API.
- [Google Material Symbols](https://fonts.google.com/icons) — Iconografía de controles y pestañas.

---

## Autora

Desarrollado por **Julieta Ramos**.