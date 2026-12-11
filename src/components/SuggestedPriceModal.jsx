import React, { useState, useMemo } from 'react';
import { X, Sparkles, Check, AlertTriangle } from 'lucide-react';
import NumericInput from './NumericInput';
import { calculateSuggestedPrice, formatPEN, formatPct } from '../utils/finance';

const MARGIN_PRESETS = [15, 20, 25, 30, 35];

export default function SuggestedPriceModal({ isOpen, onClose, product, settings, onApplyPrice }) {
  const [targetMargin, setTargetMargin] = useState('25');

  const calc = useMemo(
    () => calculateSuggestedPrice(product, settings, targetMargin),
    [product, settings, targetMargin]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-xs sm:items-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="suggested-price-title"
    >
      <div className="w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl border border-white/12 bg-[#121821] p-5 pb-safe shadow-2xl">
        {/* Handle visual móvil */}
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/15 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 id="suggested-price-title" className="text-base font-bold text-slate-50">
                Calcular Precio Sugerido
              </h2>
              <p className="text-xs text-slate-400">
                Incluye IGV, renta, pasarela y todos tus costos reales.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-xl p-2 text-slate-400 hover:bg-white/5 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Presets rápidos de margen */}
        <div className="mt-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Margen líquido objetivo
          </span>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {MARGIN_PRESETS.map((preset) => {
              const active = Number(targetMargin) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetMargin(String(preset))}
                  className={`min-h-[42px] rounded-xl text-sm font-bold font-num transition-colors ${
                    active
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-[#0d131b] text-slate-300 border border-white/10 hover:border-white/25'
                  }`}
                >
                  {preset}%
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-3">
          <NumericInput
            id="desired-margin-input"
            label="O ingresa un margen exacto"
            value={targetMargin}
            onChange={setTargetMargin}
            suffix="%"
            placeholder="25"
            highlight
          />
        </div>

        {/* Resultado del PVP sugerido */}
        {calc.ok ? (
          <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/8 p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-300">PVP Exacto Sugerido</span>
              <span className="text-[11px] text-slate-400">
                {calc.preview.esFormal ? `Régimen ${calc.preview.regimen}` : 'Sin RUC (Informal)'}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <p className="text-3xl font-extrabold text-slate-50 font-num">
                {formatPEN(calc.precioSugerido)}
              </p>
              <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300 font-num">
                +{formatPEN(calc.preview.gananciaLiquidaUnit)} / und
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
              <div>
                <div className="text-[10px] text-slate-400">Margen real</div>
                <div className="text-xs font-bold text-emerald-400 font-num">
                  {formatPct(calc.preview.margenLiquidoPct)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Impuesto/und</div>
                <div className="text-xs font-bold text-amber-300 font-num">
                  {formatPEN(calc.preview.impuestoUnit)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">ROI Lote</div>
                <div className="text-xs font-bold text-sky-300 font-num">
                  {formatPct(calc.preview.roiLotePct, 0)}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                id="apply-exact-suggested-price"
                type="button"
                onClick={() => {
                  onApplyPrice(calc.precioSugerido.toFixed(2));
                  onClose();
                }}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 active:scale-[0.98]"
              >
                <Check className="h-4 w-4" strokeWidth={2.5} />
                Usar {formatPEN(calc.precioSugerido)}
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyPrice(String(calc.precioSugeridoRedondeado));
                  onClose();
                }}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0d131b] px-4 text-sm font-semibold text-slate-100 active:scale-[0.98]"
              >
                Redondear a S/ {calc.precioSugeridoRedondeado}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
            <span>{calc.error}</span>
          </div>
        )}
      </div>
    </div>
  );
}
