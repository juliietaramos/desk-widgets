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
    }
};