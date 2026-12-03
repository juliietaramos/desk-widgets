module.exports = {
    minimal: {
        labelKey: 'styleMinimal',
        fallback: 'Minimalista',
        extraHeight: 0,
        defaultColors: {
            bgColor1: '#fce4ec',
            bgColor2: '#e1f5fe',
            accentColor: '#ad1457',
            textColor: '#2c2c2c'
        }
    },
    kawaii: {
        labelKey: 'styleKawaii',
        fallback: 'Kawaii Retro',
        extraHeight: 34,
        defaultColors: {
            bgColor1: '#ae8ca3',
            bgColor2: '#1a1b41',
            accentColor: '#00f6ed',
            textColor: '#fff8fc'
        }
    },
    flip: {
        labelKey: 'styleFlip',
        fallback: 'Flip Ejecutivo',
        extraHeight: 0,
        extraHeightByWidget: {
            calendar: 105
        },
        sizeByWidget: {
            pomodoro: { width: 420, height: 245 },
            music: { width: 380, height: 182 }
        },
        defaultColors: {
            bgColor1: '#0f0a0a',
            bgColor2: '#3e4a56',
            accentColor: '#868268',
            textColor: '#f8f9fa'
        }
    },
    retro90s: {
        labelKey: 'styleRetro90s',
        fallback: 'Retro 90s (OS Classic)',
        extraHeight: 28,
        sizeByWidget: {
            calendar: { width: 380, height: 295 },
            pomodoro: { width: 350, height: 265 }
        },
        defaultColors: {
            bgColor1: '#c0c0c0',
            bgColor2: '#000000',
            accentColor: '#7c7ce0',
            textColor: '#111111'
        }
    }
};