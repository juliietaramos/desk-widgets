# Desk Widgets

[English](README.md) | [Español](README.es.md)

Suite modular de widgets personalizables para escritorio desarrollada con **Electron**, **HTML5**, **CSS3** y **JavaScript** puro. Permite colocar ventanas flotantes y transparentes en el escritorio y configurarlas de forma independiente desde un editor visual centralizado.

---

## Widgets incluidos

- **Calendario (`widgets/calendar`):** Muestra el mes, el año, el número del día, el día de la semana y la grilla completa del mes actual con el día de hoy resaltado.
- **Hora (`widgets/clock`):** Reloj digital con actualización en tiempo real y fecha abreviada en la cabecera.
- **Pomodoro (`widgets/pomodoro`):** Temporizador de cuenta regresiva con modos _Pomodoro_, _Break corto_ y _Break largo_, barra de progreso dinámica, contador de rondas configurables antes del descanso largo, lista de tareas persistente integrada en el widget (con redimensionamiento automático de altura) y alarma sonora sintetizada mediante Web Audio API.
- **Música (`widgets/music`):** Reproductor compacto sincronizado con las sesiones multimedia activas de Windows mediante PowerShell (`media-helper.ps1`), mostrando título, artista, ícono musical, barra de progreso y controles de reproducción (_Anterior_, _Play/Pausa_, _Siguiente_).

---

## Estilos visuales (`themes/`)

La arquitectura separa la estructura de cada widget de su identidad visual mediante hojas de estilo modulares, paletas predeterminadas y redimensionamiento automático por tema configurados en `styles.js`:

- **Minimalista (`themes/minimal.css`):** Tarjetas suaves con bordes redondeados, degradados pastel y sombras difusas.
- **Kawaii Retro (`themes/kawaii.css`):** Estética de ventana retro _Cyber-Kawaii_ con barra superior (`♥`), bordes marcados, sombras sólidas desplazadas, destellos decorativos y paleta oscura de alto contraste con acentos neón.
- **Flip Ejecutivo (`themes/flip.css`):** Diseño inspirado en relojes y tableros mecánicos divididos (_split-flap_) sobre chasis oscuros tipo rack, con tarjetas abisagradas para dígitos, encabezados semanales y pista horizontal en Música y Pomodoro.
- **Retro 90s / OS Classic (`themes/retro90s.css`):** Estética de ventanas clásicas de Windows 98 y Winamp con bordes biselados 3D (`bevel`), barra de título rayada, visores LCD hundidos (`inset`), teclado numérico para el calendario y diálogo con solapas y barra segmentada en bloques para el Pomodoro.

_(Cada estilo carga su paleta predeterminada y dimensiones óptimas al seleccionarlo en el editor, manteniendo la posibilidad de personalizar cada color y tipografía individualmente)._

---

## Características principales

- **Editor centralizado con pestañas:** Interfaz con vista previa en vivo para activar o desactivar cada widget, cambiar de estilo visual, personalizar colores de fondo, acento y texto, tipografía y escala (`80%` a `135%`).
- **Posicionamiento libre y bloqueo:** Cada widget puede desbloquearse para arrastrarlo a cualquier punto de la pantalla y volver a bloquearse para evitar movimientos accidentales, permaneciendo en el escritorio sin aparecer en la barra de tareas ni en `Alt + Tab`.
- **Inicio automático con Windows:** Opción integrada en el editor (`Iniciar con Windows`) para lanzar automáticamente los widgets al iniciar sesión en el sistema.
- **Acceso rápido:** Doble clic sobre cualquier widget del escritorio (o clic en el ícono de ajustes del Pomodoro / bandeja del sistema) abre el editor directamente en la pestaña correspondiente.
- **Internacionalización (`i18n.js`):** Soporte completo en **Español (`ES`)** e **Inglés (`EN`)** aplicado en tiempo real tanto al editor como a todos los widgets activos.
- **Persistencia automática:** Las preferencias visuales, tareas del Pomodoro, tiempos, inicio automático y coordenadas (`x`, `y`) de cada widget se guardan automáticamente en `widget-config.json` dentro del directorio de datos de usuario del sistema.

---

## Estructura del proyecto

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

## Instalación y ejecución

### Opción 1: Ejecutable para Windows (`.exe`)

Descargá el instalador (`Desk Widgets Setup 1.0.0.exe`) o la versión portable (`Desk Widgets 1.0.0.exe`) desde la sección [Releases](https://github.com/juliietaramos/desk-widgets/releases) del repositorio y ejecutalo directamente en Windows.

### Opción 2: Ejecutar o compilar desde el código fuente

1. **Clonar el repositorio:**

   ```bash
   git clone [https://github.com/juliietaramos/desk-widgets.git](https://github.com/juliietaramos/desk-widgets.git)
   cd desk-widgets
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

3. **Ejecutar en modo desarrollo:**

   ```bash
   npm start
   ```

4. **Compilar instalador y versión portable para Windows (`.exe`):**

   ```bash
   npm run dist
   ```

   Los ejecutables generados se guardarán en la carpeta `dist/`.

---

## Tecnologías utilizadas

- [Electron](https://www.electronjs.org/) — Gestión de ventanas transparentes sin marco, bandeja del sistema (Tray), inicio automático (`setLoginItemSettings`) y comunicación entre procesos (`ipcMain` / `ipcRenderer`).
- [electron-builder](https://www.electron.build/) — Empaquetado del instalador NSIS y ejecutable portable para Windows.
- **HTML5 / CSS3** — Inyección dinámica de variables CSS (`insertCSS`), CSS Grid y tematización modular en tiempo real sin recargar ventanas.
- **JavaScript (ES6+)** — Lógica de temporizadores, lista de tareas persistente, renderizado de calendario, internacionalización y Web Audio API.
- [Google Material Symbols](https://fonts.google.com/icons) — Iconografía de controles y pestañas.

---

## Autora

Desarrollado por Julieta Ramos.