import React from 'react';
import {
  Calculator,
  SlidersHorizontal,
  BookmarkCheck,
  Settings2,
  Plus,
  Download,
  Monitor,
  TrendingUp,
} from 'lucide-react';
import { formatPEN, formatPct } from '../utils/finance';
import ThemeSelector from './ThemeSelector';

const NAV_ITEMS = [
  {
    id: 'evaluar',
    label: 'Evaluar Producto',
    desc: 'Caja/lote, costos y PVP',
    icon: Calculator,
  },
  {
    id: 'simular',
    label: 'Simular Estrés',
    desc: 'CPA, rechazos y ofertas',
    icon: SlidersHorizontal,
  },
  {
    id: 'guardados',
    label: 'Catálogo Guardado',
    desc: 'Comparar y exportar CSV',
    icon: BookmarkCheck,
  },
  {
    id: 'ajustes',
    label: 'Ajustes del Negocio',
    desc: 'SUNAT, TC y gastos fijos',
    icon: Settings2,
  },
];

export default function DesktopSidebar({
  activeTab,
  onChangeTab,
  savedCount,
  result,
  themeMode,
  onChangeThemeMode,
  onNewProduct,
  onExportCSV,
}) {
  const statusDot =
    result.semaforo.status === 'verde'
      ? 'bg-emerald-400'
      : result.semaforo.status === 'amarillo'
      ? 'bg-yellow-400'
      : 'bg-red-500';

  const statusText =
    result.semaforo.status === 'verde'
      ? 'text-emerald-400'
      : result.semaforo.status === 'amarillo'
      ? 'text-yellow-300'
      : 'text-red-400';

  return (
    <aside
      aria-label="Navegación de escritorio"
      className="hidden lg:flex lg:flex-col lg:w-[264px] xl:w-[280px] lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh border-r border-white/10 bg-[#0d1219] px-4 py-5 justify-between"
    >
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400">
              <TrendingUp className="h-5 w-5" strokeWidth={2.4} />
            </div>
            <div className="min-w-0">
              <div className="truncate text-base font-extrabold tracking-tight text-slate-50">
                RentabilidadPro
              </div>
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <Monitor className="h-3 w-3 text-emerald-400" />
                <span>E-commerce Perú · PC</span>
              </div>
            </div>
          </div>
        </div>

        {/* Acción rápida Nuevo Producto */}
        <button
          id="sidebar-new-product-btn"
          type="button"
          onClick={onNewProduct}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3.5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-950/30 hover:bg-emerald-400 transition-colors active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.6} />
          Evaluar nuevo producto
        </button>

        {/* Menú principal */}
        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'bg-emerald-500/12 border border-emerald-500/35 text-emerald-300'
                    : 'border border-transparent text-slate-300 hover:bg-white/[0.04] hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-400'}`}
                    strokeWidth={active ? 2.3 : 1.9}
                  />
                  <div className="min-w-0">
                    <div className={`truncate text-xs ${active ? 'font-extrabold' : 'font-semibold'}`}>
                      {item.label}
                    </div>
                    <div className="truncate text-[10px] text-slate-400">{item.desc}</div>
                  </div>
                </div>
                {item.id === 'guardados' && savedCount > 0 && (
                  <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 font-num shrink-0">
                    {savedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer de tema, estado en vivo y Exportar CSV */}
      <div className="space-y-2.5 pt-4 border-t border-white/8">
        <div>
          <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Apariencia
          </div>
          <ThemeSelector
            themeMode={themeMode}
            onChangeThemeMode={onChangeThemeMode}
            variant="segmented"
          />
        </div>

        <div className="rounded-xl border border-white/8 bg-[#121821] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400 font-semibold">Evaluación actual</span>
            <span className="flex items-center gap-1.5 font-bold text-slate-200">
              <span className={`h-2 w-2 rounded-full ${statusDot}`} />
              {result.semaforo.label}
            </span>
          </div>
          <div className="flex items-baseline justify-between font-num">
            <span className={`text-base font-extrabold ${statusText}`}>
              {formatPEN(result.gananciaLiquidaUnit)}/u
            </span>
            <span className={`text-xs font-bold ${statusText}`}>
              {formatPct(result.margenLiquidoPct)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/6">
            <span>{result.esFormal ? `Formal (${result.regimen})` : 'Sin RUC'}</span>
            <span>{result.incluirPublicidad ? 'Ads pagados' : 'Orgánico'}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={savedCount === 0}
          onClick={onExportCSV}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-[#121821] px-3 py-2 text-xs font-bold text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300 disabled:opacity-40 transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          Exportar catálogo CSV
        </button>
      </div>
    </aside>
  );
}
