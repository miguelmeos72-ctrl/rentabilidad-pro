import React, { useState, useMemo } from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  ArrowRight,
  Flame,
  TrendingDown,
  ShieldAlert,
  Megaphone,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import { calculateProfitability, formatPEN, formatPct, toNumber } from '../utils/finance';

function statusBadge(status) {
  if (status === 'verde') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
  if (status === 'amarillo') return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
  return 'bg-red-500/15 text-red-300 border-red-500/35';
}

function statusText(status) {
  if (status === 'verde') return 'text-emerald-400';
  if (status === 'amarillo') return 'text-amber-400';
  return 'text-red-400';
}

export default function SimulateTab({
  currentProduct,
  savedProducts,
  settings,
  resolvedTheme = 'dark',
  onApplyToEvaluator,
}) {
  const isLight = resolvedTheme === 'light';
  const [selectedSourceId, setSelectedSourceId] = useState('__current__');

  const sourceProduct = useMemo(() => {
    if (selectedSourceId === '__current__') return currentProduct;
    return savedProducts.find((p) => p.id === selectedSourceId) || currentProduct;
  }, [selectedSourceId, currentProduct, savedProducts]);

  const baseCpa =
    sourceProduct.incluirPublicidad === false
      ? 0
      : toNumber(sourceProduct.cpaPublicidadUnit, 0);
  const basePrecio = toNumber(sourceProduct.precioVenta, 0);
  const baseRechazo =
    sourceProduct.modalidadPago === 'CONTRAENTREGA'
      ? toNumber(sourceProduct.tasaRechazoPct, 15)
      : 0;

  const [simCpa, setSimCpa] = useState(baseCpa);
  const [simRechazo, setSimRechazo] = useState(baseRechazo);
  const [forceContraentrega, setForceContraentrega] = useState(
    sourceProduct.modalidadPago === 'CONTRAENTREGA'
  );
  const [simPrecio, setSimPrecio] = useState(basePrecio);

  const handleSelectSource = (newId) => {
    setSelectedSourceId(newId);
    const nextProd =
      newId === '__current__'
        ? currentProduct
        : savedProducts.find((p) => p.id === newId) || currentProduct;
    setSimCpa(
      nextProd.incluirPublicidad === false ? 0 : toNumber(nextProd.cpaPublicidadUnit, 0)
    );
    setSimPrecio(toNumber(nextProd.precioVenta, 0));
    const isCE = nextProd.modalidadPago === 'CONTRAENTREGA';
    setForceContraentrega(isCE);
    setSimRechazo(isCE ? toNumber(nextProd.tasaRechazoPct, 15) : 0);
  };

  const baseResult = useMemo(
    () => calculateProfitability(sourceProduct, settings),
    [sourceProduct, settings]
  );

  const stressedProduct = useMemo(
    () => ({
      ...sourceProduct,
      incluirPublicidad: simCpa > 0,
      cpaPublicidadUnit: simCpa,
      precioVenta: simPrecio,
      modalidadPago: forceContraentrega ? 'CONTRAENTREGA' : 'PREPAGO',
      tasaRechazoPct: forceContraentrega ? simRechazo : 0,
      costoRetornoCourier:
        forceContraentrega && toNumber(sourceProduct.costoRetornoCourier, 0) === 0
          ? 8
          : sourceProduct.costoRetornoCourier,
    }),
    [sourceProduct, simCpa, simPrecio, forceContraentrega, simRechazo]
  );

  const stressedResult = useMemo(
    () => calculateProfitability(stressedProduct, settings),
    [stressedProduct, settings]
  );

  const maxCpaSlider = Math.max(50, Math.ceil(baseCpa * 3));
  const minPriceSlider = Math.max(1, Math.floor(basePrecio * 0.5));
  const maxPriceSlider = Math.max(20, Math.ceil(basePrecio * 1.25));

  const deltaGanancia = stressedResult.gananciaLiquidaUnit - baseResult.gananciaLiquidaUnit;
  const deltaMargen = stressedResult.margenLiquidoPct - baseResult.margenLiquidoPct;

  const handleReset = () => {
    setSimCpa(baseCpa);
    setSimPrecio(basePrecio);
    const isCE = sourceProduct.modalidadPago === 'CONTRAENTREGA';
    setForceContraentrega(isCE);
    setSimRechazo(isCE ? toNumber(sourceProduct.tasaRechazoPct, 15) : 0);
  };

  const applyPreset = (preset) => {
    if (preset === 'base') {
      handleReset();
    } else if (preset === 'cpa50') {
      handleReset();
      setSimCpa(Number((Math.max(baseCpa, 8) * 1.5).toFixed(1)));
    } else if (preset === 'rechazo25') {
      handleReset();
      setForceContraentrega(true);
      setSimRechazo(25);
    } else if (preset === 'promo15') {
      handleReset();
      setSimPrecio(Number((basePrecio * 0.85).toFixed(2)));
    } else if (preset === 'tormenta') {
      setSimCpa(Number((Math.max(baseCpa, 8) * 1.4).toFixed(1)));
      setForceContraentrega(true);
      setSimRechazo(25);
      setSimPrecio(Number((basePrecio * 0.9).toFixed(2)));
    }
  };

  const compareChartData = [
    {
      name: 'Base',
      ganancia: Number(baseResult.gananciaLiquidaUnit.toFixed(2)),
      color: '#38BDF8',
    },
    {
      name: 'Estrés',
      ganancia: Number(stressedResult.gananciaLiquidaUnit.toFixed(2)),
      color:
        stressedResult.semaforo.status === 'verde'
          ? '#10B981'
          : stressedResult.semaforo.status === 'amarillo'
          ? '#F59E0B'
          : '#EF4444',
    },
  ];

  return (
    <div className="pb-6">
      <header className="sticky top-0 lg:static z-30 border-b border-white/10 bg-[#0b0f14]/95 backdrop-blur-md px-4 lg:px-8 py-3.5 lg:py-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-5 w-5 text-purple-400" />
            <div>
              <h1 className="text-base lg:text-xl font-extrabold text-slate-100 leading-tight">
                Simulador de Estrés
              </h1>
              <p className="text-[11px] lg:text-xs text-slate-400">
                Prueba si tu producto sobrevive a días malos de campaña
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 rounded-xl border border-white/12 bg-[#121821] px-3 py-2 text-xs font-bold text-slate-200 hover:border-white/25 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restablecer Base
          </button>
        </div>

        {/* Selector de producto a simular */}
        <div className="mt-3 lg:max-w-lg">
          <select
            id="sim-product-select"
            value={selectedSourceId}
            onChange={(e) => handleSelectSource(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#121821] px-3 text-xs font-semibold text-slate-100 focus:border-purple-400 focus:outline-none"
          >
            <option value="__current__">
              Actual en Evaluador: {currentProduct.nombre || 'Producto sin nombre'} (
              {formatPEN(toNumber(currentProduct.precioVenta))})
            </option>
            {savedProducts.map((p) => (
              <option key={p.id} value={p.id}>
                Guardado: {p.nombre || 'Sin nombre'} ({formatPEN(toNumber(p.precioVenta))})
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-4 lg:pt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 lg:items-start">
        {/* COLUMNA DERECHA EN PC (IMPACTO + GRÁFICO STICKY) / PRIMERO EN MÓVIL */}
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:sticky lg:top-6 space-y-4">
          {/* Comparativa Base vs Escenario Estresado */}
          <section className="rounded-2xl border border-white/10 bg-[#121821] p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Impacto en vivo
              </span>
              <span
                className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${statusBadge(
                  stressedResult.semaforo.status
                )}`}
              >
                {stressedResult.semaforo.label}
              </span>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div className="rounded-xl bg-[#0d131b] p-3 border border-white/8">
                <div className="text-[10px] font-semibold uppercase text-slate-400">Base</div>
                <div className="mt-1 text-lg font-extrabold text-slate-200 font-num">
                  {formatPEN(baseResult.gananciaLiquidaUnit)}
                </div>
                <div className="text-xs font-bold text-slate-400 font-num">
                  {formatPct(baseResult.margenLiquidoPct)} margen
                </div>
              </div>

              <ArrowRight className="h-5 w-5 text-slate-500" />

              <div className="rounded-xl bg-[#0d131b] p-3 border border-white/15">
                <div className="text-[10px] font-semibold uppercase text-slate-400">Simulado</div>
                <div
                  className={`mt-1 text-lg font-extrabold font-num ${statusText(
                    stressedResult.semaforo.status
                  )}`}
                >
                  {formatPEN(stressedResult.gananciaLiquidaUnit)}
                </div>
                <div
                  className={`text-xs font-bold font-num ${statusText(
                    stressedResult.semaforo.status
                  )}`}
                >
                  {formatPct(stressedResult.margenLiquidoPct)} margen
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/8 pt-3 text-center font-num">
              <div>
                <div className="text-[10px] text-slate-400">Variación S/</div>
                <div
                  className={`text-xs font-bold ${
                    deltaGanancia < 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {deltaGanancia >= 0 ? '+' : ''}
                  {formatPEN(deltaGanancia)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Variación %</div>
                <div
                  className={`text-xs font-bold ${
                    deltaMargen < 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {deltaMargen >= 0 ? '+' : ''}
                  {deltaMargen.toFixed(1)} pts
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">P. Equilibrio</div>
                <div className="text-xs font-bold text-slate-100">
                  {stressedResult.puntoEquilibrioUnidades !== null
                    ? `${stressedResult.puntoEquilibrioUnidades} und`
                    : 'Inviable'}
                </div>
              </div>
            </div>
          </section>

          {/* Mini gráfico comparativo de ganancia unitaria */}
          <section className="rounded-2xl border border-white/10 bg-[#121821] p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Ganancia Líquida por Unidad: Base vs Estrés
            </h3>
            <div className="h-[140px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={compareChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                >
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `S/${v}`}
                    tick={{ fill: isLight ? '#475569' : '#94A3B8', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={52}
                    tick={{ fill: isLight ? '#0F172A' : '#E2E8F0', fontSize: 12, fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine x={0} stroke={isLight ? '#CBD5E1' : '#334155'} />
                  <Tooltip
                    formatter={(v) => [formatPEN(v), 'Ganancia líquida']}
                    contentStyle={{
                      backgroundColor: isLight ? '#ffffff' : '#0d131b',
                      border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255,255,255,0.12)',
                      color: isLight ? '#0f172a' : '#f8fafc',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="ganancia" radius={[0, 8, 8, 0]} maxBarSize={28}>
                    {compareChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <button
            id="apply-simulation-btn"
            type="button"
            onClick={() =>
              onApplyToEvaluator({
                ...stressedProduct,
                cpaPublicidadUnit: String(simCpa),
                precioVenta: String(simPrecio),
                tasaRechazoPct: String(forceContraentrega ? simRechazo : sourceProduct.tasaRechazoPct),
              })
            }
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 active:scale-[0.98]"
          >
            <Check className="h-4 w-4" strokeWidth={2.5} />
            Aplicar escenario al Evaluador
          </button>
        </div>

        {/* COLUMNA IZQUIERDA EN PC (PRESETS + SLIDERS) */}
        <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 space-y-4">
          <section>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Escenarios rápidos
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { id: 'cpa50', label: 'CPA +50%' },
                { id: 'rechazo25', label: 'Rechazo 25%' },
                { id: 'promo15', label: 'Promo -15%' },
                { id: 'tormenta', label: 'Tormenta perfecta' },
              ].map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => applyPreset(chip.id)}
                  className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#121821] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-purple-400/50 active:scale-95"
                >
                  {chip.id === 'tormenta' && <Flame className="h-3.5 w-3.5 text-rose-400" />}
                  {chip.label}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3.5">
            {/* Slider 1: Subir CPA de Publicidad */}
            <div className="rounded-2xl border border-purple-400/25 bg-[#121821] p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-purple-400" />
                  <span className="text-sm font-bold text-slate-100">CPA de Publicidad</span>
                </div>
                <div className="text-right font-num">
                  <span className="text-base font-extrabold text-purple-300">
                    {simCpa > 0 ? formatPEN(simCpa) : 'Orgánico (S/ 0)'}
                  </span>
                  <span className="ml-1.5 text-[11px] text-slate-400">
                    (Base {formatPEN(baseCpa)})
                  </span>
                </div>
              </div>
              <input
                id="slider-cpa"
                type="range"
                min={0}
                max={maxCpaSlider}
                step={0.5}
                value={simCpa}
                onChange={(e) => setSimCpa(parseFloat(e.target.value))}
                className="pro-slider pro-slider-amber"
              />
              <div className="mt-2 flex justify-between text-[10px] text-slate-400 font-num">
                <span>S/ 0 (Orgánico)</span>
                <span>S/ {Math.round(maxCpaSlider / 2)}</span>
                <span>S/ {maxCpaSlider}</span>
              </div>
            </div>

            {/* Slider 2: Tasa de Rechazo Contraentrega */}
            <div className="rounded-2xl border border-rose-400/25 bg-[#121821] p-4">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-400" />
                  <span className="text-sm font-bold text-slate-100">Rechazo Contraentrega</span>
                </div>
                <div className="text-right font-num">
                  <span className="text-base font-extrabold text-rose-400">
                    {forceContraentrega ? `${simRechazo.toFixed(0)}%` : 'Prepago (0%)'}
                  </span>
                </div>
              </div>

              {!forceContraentrega && (
                <p className="mb-2.5 text-[11px] text-slate-400">
                  Mueve el slider para activar contraentrega y medir el impacto de rechazos.
                </p>
              )}

              <input
                id="slider-rechazo"
                type="range"
                min={0}
                max={50}
                step={1}
                value={forceContraentrega ? simRechazo : 0}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setForceContraentrega(v > 0);
                  setSimRechazo(v);
                }}
                className="pro-slider pro-slider-rose"
              />
              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 font-num">
                <span>0% (Prepago)</span>
                <span>Sobrecosto: {formatPEN(stressedResult.sobrecostoRechazo)}/und</span>
                <span>50%</span>
              </div>
            </div>

            {/* Slider 3: Bajar Precio de Venta */}
            <div className="rounded-2xl border border-emerald-400/25 bg-[#121821] p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-emerald-400" />
                  <span className="text-sm font-bold text-slate-100">Precio de Venta (PVP)</span>
                </div>
                <div className="text-right font-num">
                  <span className="text-base font-extrabold text-slate-100">
                    {formatPEN(simPrecio)}
                  </span>
                  {basePrecio > 0 && (
                    <span
                      className={`ml-1.5 text-[11px] font-bold ${
                        simPrecio < basePrecio ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      ({simPrecio >= basePrecio ? '+' : ''}
                      {(((simPrecio - basePrecio) / basePrecio) * 100).toFixed(0)}%)
                    </span>
                  )}
                </div>
              </div>
              <input
                id="slider-precio"
                type="range"
                min={minPriceSlider}
                max={maxPriceSlider}
                step={1}
                value={Math.min(maxPriceSlider, Math.max(minPriceSlider, simPrecio))}
                onChange={(e) => setSimPrecio(parseFloat(e.target.value))}
                className="pro-slider"
              />
              <div className="mt-2 flex justify-between text-[10px] text-slate-400 font-num">
                <span>{formatPEN(minPriceSlider, 0)}</span>
                <span>Base {formatPEN(basePrecio, 0)}</span>
                <span>{formatPEN(maxPriceSlider, 0)}</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
