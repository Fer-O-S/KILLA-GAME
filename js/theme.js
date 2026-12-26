'use strict';
/* Sistema de diseño centralizado: Ilustración Cómic Cálida (estilo Extreme Pamplona) + HUD Moderno. */
const THEME = {
  colors: {
    bg: '#18141E',
    bgDeep: '#100D15',
    surface: 'rgba(22, 18, 28, 0.86)',
    surfaceStrong: 'rgba(18, 15, 24, 0.95)',
    surfaceGlass: 'rgba(28, 22, 34, 0.78)',
    border: 'rgba(255, 184, 48, 0.42)',
    borderStrong: 'rgba(255, 184, 48, 0.85)',
    borderDanger: 'rgba(230, 57, 70, 0.85)',
    primary: '#FFB830',
    primarySoft: '#FFE08A',
    primaryDim: '#6B4E1E',
    secondary: '#F97316',
    secondarySoft: '#FDBA74',
    danger: '#E63946',
    dangerSoft: '#FF8590',
    boost: '#00C896',
    boostSoft: '#7CFFD6',
    gold: '#FFD166',
    goldSoft: '#FFF3C4',
    text: '#FFF9EE',
    textMuted: '#CFC4B4',
    ink: '#171214',
    spit: '#A3E635',
    spitCore: '#ECFCCB',
  },
  fonts: {
    hud: '"Bahnschrift", "Rajdhani", "Segoe UI", system-ui, sans-serif',
    ui: '"Segoe UI", "Inter", system-ui, -apple-system, sans-serif',
    mono: '"Cascadia Code", "Consolas", monospace',
  },
  biomes: {
    terrazas: { tag: 'ETAPA 01 · TERRAZAS DEL SOL', accent: '#FFB830' },
    mercado:  { tag: 'ETAPA 02 · PLAZA DEL MERCADO', accent: '#E63946' },
    puente:   { tag: 'ETAPA 03 · PUENTE ESMERALDA', accent: '#00C896' },
    nevado:   { tag: 'ETAPA 04 · CUMBRE NEVADA', accent: '#60A5FA' },
    fiesta:   { tag: 'ETAPA 05 · GRAN FIESTA', accent: '#F97316' },
  },
  fx: {
    shakeScale: 14,
    hitFlash: 0.24,
    boostFlash: 0.18,
    dangerGap: 215,
  },
  applyCssVars(el = document.documentElement) {
    const c = this.colors;
    const vars = {
      '--bg': c.bg,
      '--bg-deep': c.bgDeep,
      '--surface': c.surface,
      '--surface-strong': c.surfaceStrong,
      '--surface-glass': c.surfaceGlass,
      '--border': c.border,
      '--border-strong': c.borderStrong,
      '--border-danger': c.borderDanger,
      '--primary': c.primary,
      '--primary-soft': c.primarySoft,
      '--primary-dim': c.primaryDim,
      '--secondary': c.secondary,
      '--danger': c.danger,
      '--danger-soft': c.dangerSoft,
      '--boost': c.boost,
      '--gold': c.gold,
      '--text': c.text,
      '--text-muted': c.textMuted,
      '--font-hud': this.fonts.hud,
      '--font-ui': this.fonts.ui,
      '--font-mono': this.fonts.mono,
    };
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  },
};

if (typeof document !== 'undefined') THEME.applyCssVars();
