'use strict';
/* Sistema de diseño centralizado: Cyberpunk Neón Oscuro (Neo-Andino).
   Todos los colores, tipografías, métricas de HUD y parámetros de feedback visual viven aquí. */
const THEME = {
  colors: {
    bg: '#0D0E15',
    bgDeep: '#07080F',
    surface: 'rgba(16, 19, 34, 0.84)',
    surfaceStrong: 'rgba(13, 14, 24, 0.94)',
    surfaceGlass: 'rgba(20, 24, 44, 0.72)',
    border: 'rgba(0, 240, 255, 0.34)',
    borderStrong: 'rgba(0, 240, 255, 0.78)',
    borderDanger: 'rgba(255, 42, 95, 0.72)',
    primary: '#00F0FF',
    primarySoft: '#8AF7FF',
    primaryDim: '#104D66',
    secondary: '#A855F7',
    secondarySoft: '#D8B4FE',
    danger: '#FF2A5F',
    dangerSoft: '#FF7EA0',
    boost: '#00F5B8',
    boostSoft: '#9DFFE6',
    gold: '#FFD166',
    goldSoft: '#FFF0B8',
    text: '#F4F4F6',
    textMuted: '#9BA3B8',
    ink: '#080914',
    spit: '#B8FF2C',
    spitCore: '#ECFFB3',
  },
  fonts: {
    hud: '"Bahnschrift", "Rajdhani", "Orbitron", "Segoe UI", system-ui, sans-serif',
    ui: '"Segoe UI", "Inter", system-ui, -apple-system, sans-serif',
    mono: '"Cascadia Code", "Consolas", monospace',
  },
  biomes: {
    terrazas: { tag: 'SECTOR 01 · NEÓN ANDINO', accent: '#00F0FF' },
    mercado:  { tag: 'SECTOR 02 · BAZAR SYNTH', accent: '#FF2A85' },
    puente:   { tag: 'SECTOR 03 · ABISMO BIO-CIAN', accent: '#00F5B8' },
    nevado:   { tag: 'SECTOR 04 · CUMBRE CRIO', accent: '#7CC6FF' },
    fiesta:   { tag: 'SECTOR 05 · ALBA RETROWAVE', accent: '#FFD166' },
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
