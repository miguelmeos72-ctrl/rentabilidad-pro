import React, { useState } from 'react';
import {
  Settings2,
  Landmark,
  Building2,
  Target,
  Plus,
  Trash2,
  Smartphone,
  RefreshCw,
  Palette,
} from 'lucide-react';
import NumericInput from './NumericInput';
import ThemeSelector from './ThemeSelector';
import { TAX_REGIMES, getTotalGastosFijos, formatPEN, toNumber } from '../utils/finance';

const META_PRESETS = [50, 100, 150, 300, 500];

export default function SettingsTab({
  settings,
  themeMode = 'system',
  resolvedTheme = 'dark',
  onChangeThemeMode,
  onChangeSettings,
  onSyncDefaultsToDraft,
}) {
  const [newItemName, setNewItemName] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');

  const totalGastosFijos = getTotalGastosFijos(settings);
  const metaUnidades = Math.max(1, toNumber(settings.metaUnidadesMensuales, 100));
  const gastoFijoUnit = totalGastosFijos / metaUnidades;

  const updateField = (field, value) => {
    onChangeSettings({ ...settings, [field]: value });
  };

  const updateFixedItem = (id, key, value) => {
    const updated = settings.gastosFijosItems.map((item) =>
      item.id === id ? { ...item, [key]: value } : item
    );
    updateField('gastosFijosItems', updated);
  };

  const removeFixedItem = (id) => {
    const updated = settings.gastosFijosItems.filter((item) => item.id !== id);
    updateField('gastosFijosItems', updated);
  };

  const addFixedItem = (e) => {
    e.preventDefault();
    const trimmed = newItemName.trim();
    if (!trimmed) return;
    const item = {
      id: `gf-${Date.now()}`,
      nombre: trimmed,
      monto: toNumber(newItemAmount, 0),
    };
    updateField('gastosFijosItems', [...settings.gastosFijosItems, item]);
    setNewItemName('');
    setNewItemAmount('');
  };

  return (
    <div className="pb-6">
      <header className="sticky top-0 lg:static z-30 border-b border-white/10 bg-[#0b0f14]/95 backdrop-blur-md px-4 lg:px-8 py-3.5 lg:py-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Settings2 className="h-5 w-5 text-emerald-400" />
            <div>
              <h1 className="text-base lg:text-xl font-extrabold text-slate-100 leading-tight">
                Ajustes del Negocio
              </h1>
              <p className="text-[11px] lg:text-xs text-slate-400">
                Apariencia, régimen tributario, gastos fijos y meta mensual
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-4 lg:pt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 lg:items-start">
        {/* COLUMNA IZQUIERDA PC: Apariencia + Régimen SUNAT + Meta mensual */}
        <div className="lg:col-span-6 space-y-4">
          {/* Selector de Tema: Sistema / Claro / Oscuro */}
          <section className="rounded-2xl border border-white/10 bg-[#121821] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-purple-400" />
                <h2 className="text-sm font-bold text-slate-100">Apariencia de la página</h2>
              </div>
              <span className="rounded-lg bg-white/5 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                Activo: {resolvedTheme === 'light' ? 'Claro' : 'Oscuro'}
              </span>
            </div>
            <ThemeSelector
              themeMode={themeMode}
              onChangeThemeMode={onChangeThemeMode}
              variant="cards"
            />
          </section>

          {/* Régimen Tributario por Defecto */}
          <section className="rounded-2xl border border-white/10 bg-[#121821] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Landmark className="h-4 w-4 text-yellow-400" />
                <h2 className="text-sm font-bold text-slate-100">Situación Tributaria por Defecto</h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0d131b] p-1 border border-white/10">
              <button
                type="button"
                onClick={() => updateField('esFormalDefault', false)}
                className={`min-h-[38px] rounded-lg text-xs font-bold ${
                  !settings.esFormalDefault ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                }`}
              >
                Sin RUC (Recién inicio)
              </button>
              <button
                type="button"
                onClick={() => updateField('esFormalDefault', true)}
                className={`min-h-[38px] rounded-lg text-xs font-bold ${
                  settings.esFormalDefault ? 'bg-yellow-400 text-slate-950' : 'text-slate-400'
                }`}
              >
                Formal con RUC
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {TAX_REGIMES.map((r) => {
                const active = settings.regimenDefault === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => updateField('regimenDefault', r.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? 'border-yellow-400 bg-yellow-400/12'
                        : 'border-white/10 bg-[#0d131b] hover:border-white/20'
                    }`}
                  >
                    <div
                      className={`text-xs font-extrabold ${
                        active ? 'text-yellow-300' : 'text-slate-100'
                      }`}
                    >
                      {r.label}
                    </div>
                    <p className="mt-1 text-[10px] leading-snug text-slate-400">{r.description}</p>
                  </button>
                );
              })}
            </div>

            {settings.regimenDefault === 'NRUS' && (
              <div className="flex items-center justify-between rounded-xl bg-[#0d131b] p-3 border border-white/8">
                <span className="text-xs font-semibold text-slate-200">Cuota mensual NRUS</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[20, 50].map((cuota) => (
                    <button
                      key={cuota}
                      type="button"
                      onClick={() => updateField('cuotaNrus', cuota)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-bold font-num ${
                        Number(settings.cuotaNrus) === cuota
                          ? 'bg-yellow-400 text-slate-950'
                          : 'bg-white/5 text-slate-300'
                      }`}
                    >
                      S/ {cuota}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 items-center">
              <NumericInput
                id="settings-tc-input"
                label="Tipo de cambio USD"
                value={settings.tipoCambio}
                onChange={(val) => updateField('tipoCambio', val)}
                prefix="S/"
                placeholder="3.75"
              />
              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-slate-300">Factura por defecto</span>
                <button
                  type="button"
                  onClick={() => updateField('conFacturaDefault', !settings.conFacturaDefault)}
                  className={`min-h-[50px] rounded-xl border text-xs font-bold transition-colors ${
                    settings.conFacturaDefault
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/12 bg-[#0d131b] text-slate-400'
                  }`}
                >
                  {settings.conFacturaDefault ? 'Sí, con factura' : 'Sin factura'}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={onSyncDefaultsToDraft}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-[#0d131b] text-xs font-bold text-slate-200 hover:border-emerald-500/40 active:scale-[0.99]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
              Aplicar régimen y TC al producto actual
            </button>
          </section>

          {/* Meta Mensual de Unidades */}
          <section className="rounded-2xl border border-white/10 bg-[#121821] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-sky-400" />
              <h2 className="text-sm font-bold text-slate-100">Meta Mensual de Unidades</h2>
            </div>

            <NumericInput
              id="settings-meta-unidades"
              label="Ventas mensuales estimadas"
              hint="Divide gastos fijos y NRUS"
              value={settings.metaUnidadesMensuales}
              onChange={(val) => updateField('metaUnidadesMensuales', val)}
              suffix="und / mes"
              inputMode="numeric"
              placeholder="150"
            />

            <div className="grid grid-cols-5 gap-1.5">
              {META_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => updateField('metaUnidadesMensuales', String(n))}
                  className={`min-h-[38px] rounded-xl text-xs font-bold font-num ${
                    Number(settings.metaUnidadesMensuales) === n
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-[#0d131b] text-slate-300 border border-white/10'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* COLUMNA DERECHA PC: Resumen + Gastos Fijos Mensuales + Info PWA */}
        <div className="lg:col-span-6 space-y-4">
          <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.08] p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Gasto fijo prorrateado por unidad
                </div>
                <div className="mt-1 text-2xl font-extrabold text-slate-50 font-num">
                  {formatPEN(gastoFijoUnit)} / und
                </div>
                <div className="mt-0.5 text-xs text-slate-300 font-num">
                  {formatPEN(totalGastosFijos)} mensuales ÷ {metaUnidades} unidades meta
                </div>
              </div>
              <Target className="h-8 w-8 text-emerald-400 shrink-0" />
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#121821] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-purple-300" />
                <h2 className="text-sm font-bold text-slate-100">Gastos Fijos Mensuales</h2>
              </div>
              <span className="text-sm font-extrabold text-slate-100 font-num">
                {formatPEN(totalGastosFijos)}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Estructura e-commerce sin tienda física: internet, celular, apps, herramientas y sueldo.
            </p>

            <div className="space-y-2.5">
              {settings.gastosFijosItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0d131b] p-2.5"
                >
                  <input
                    type="text"
                    value={item.nombre}
                    onChange={(e) => updateFixedItem(item.id, 'nombre', e.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-slate-100 focus:outline-none"
                    placeholder="Concepto"
                  />
                  <div className="flex items-center rounded-lg border border-white/10 bg-[#121821] px-2">
                    <span className="text-xs font-bold text-slate-400 font-num">S/</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={item.monto}
                      onChange={(e) => {
                        const raw = e.target.value.replace(',', '.');
                        if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
                          updateFixedItem(item.id, 'monto', raw);
                        }
                      }}
                      className="w-20 min-h-[38px] bg-transparent pl-1 text-right text-sm font-bold text-slate-100 font-num focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="Eliminar gasto fijo"
                    onClick={() => removeFixedItem(item.id)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/15 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={addFixedItem} className="pt-2 border-t border-white/8 flex gap-2">
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Nuevo gasto (ej. Contador)"
                className="min-w-0 flex-1 min-h-[44px] rounded-xl border border-white/12 bg-[#0d131b] px-3 text-xs font-medium text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
              <input
                type="text"
                inputMode="decimal"
                value={newItemAmount}
                onChange={(e) => {
                  const raw = e.target.value.replace(',', '.');
                  if (raw === '' || /^\d*\.?\d*$/.test(raw)) setNewItemAmount(raw);
                }}
                placeholder="S/ 0"
                className="w-24 min-h-[44px] rounded-xl border border-white/12 bg-[#0d131b] px-3 text-right text-xs font-bold text-slate-100 font-num placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Agregar gasto fijo"
                className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 active:scale-95"
              >
                <Plus className="h-5 w-5" strokeWidth={2.5} />
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-white/8 bg-[#121821]/70 p-4 flex items-start gap-3">
            <Smartphone className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-400 leading-relaxed">
              <p className="font-bold text-slate-200">Adaptable a Celular (PWA) y PC</p>
              <p className="mt-0.5">
                En celular se muestra con barra inferior táctil; en PC se abre automáticamente en
                panel ancho de 2 columnas con menú lateral. Tus datos se guardan localmente en cada
                dispositivo (<code className="text-slate-300">localStorage</code>).
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
