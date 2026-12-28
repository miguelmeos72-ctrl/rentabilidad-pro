import React from 'react';
import { Monitor, Sun, Moon } from 'lucide-react';
import { THEME_OPTIONS } from '../utils/theme';

const ICONS = {
  system: Monitor,
  light: Sun,
  dark: Moon,
};

/**
 * Selector de tema en 3 variantes:
 * - 'segmented': barra compacta de 3 botones (Sistema / Claro / Oscuro) para PC Sidebar
 * - 'cycle': botón compacto de 1 toque para encabezado móvil
 * - 'cards': 3 tarjetas descriptivas para Ajustes
 */
export default function ThemeSelector({ themeMode, onChangeThemeMode, variant = 'segmented' }) {
  if (variant === 'cycle') {
    const order = ['system', 'light', 'dark'];
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    const CurrentIcon = ICONS[themeMode] || Monitor;
    const label = themeMode === 'system' ? 'Auto' : themeMode === 'light' ? 'Claro' : 'Oscuro';

    return (
      <button
        id="mobile-theme-btn"
        type="button"
        onClick={() => onChangeThemeMode(next)}
        title={`Tema: ${label} (toca para cambiar)`}
        aria-label={`Cambiar tema, actual: ${label}`}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#121821] text-slate-300 hover:text-slate-100 active:scale-95"
      >
        <CurrentIcon className="h-3.5 w-3.5" />
      </button>
    );
  }

  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-3 gap-2">
        {THEME_OPTIONS.map((opt) => {
          const Icon = ICONS[opt.id];
          const active = themeMode === opt.id;
          return (
            <button
              key={opt.id}
              id={`settings-theme-${opt.id}`}
              type="button"
              onClick={() => onChangeThemeMode(opt.id)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors ${
                active
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                  : 'border-white/10 bg-[#0d131b] text-slate-300 hover:border-white/25'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-extrabold">{opt.label}</span>
              <span className="text-[10px] leading-tight text-slate-400">{opt.desc}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // 'segmented'
  return (
    <div
      role="group"
      aria-label="Seleccionar tema visual"
      className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#121821] p-1"
    >
      {THEME_OPTIONS.map((opt) => {
        const Icon = ICONS[opt.id];
        const active = themeMode === opt.id;
        return (
          <button
            key={opt.id}
            id={`sidebar-theme-${opt.id}`}
            type="button"
            onClick={() => onChangeThemeMode(opt.id)}
            className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-1.5 text-[11px] font-bold transition-colors ${
              active
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{opt.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
