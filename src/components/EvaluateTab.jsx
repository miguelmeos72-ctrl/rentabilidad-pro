import React, { useState, useMemo } from 'react';
import {
  Truck,
  ShieldAlert,
  Landmark,
  Building2,
  Sparkles,
  Save,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Tag,
} from 'lucide-react';
import NumericInput from './NumericInput';
import CostBreakdownChart from './CostBreakdownChart';
import SuggestedPriceModal from './SuggestedPriceModal';
import {
  TAX_REGIMES,
  calculateSuggestedPrice,
  formatPEN,
  formatPct,
  toNumber,
} from '../utils/finance';

function getSemaforoStyles(status) {
  if (status === 'verde') {
    return {
      pillBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
      cardBg: 'bg-emerald-500/10 border-emerald-500/35',
      text: 'text-emerald-400',
      dot: 'bg-emerald-400',
      icon: CheckCircle2,
    };
  }
  if (status === 'amarillo') {
    return {
      pillBg: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
      cardBg: 'bg-amber-500/10 border-amber-500/35',
      text: 'text-amber-400',
      dot: 'bg-amber-400',
      icon: AlertTriangle,
    };
  }
  return {
    pillBg: 'bg-red-500/15 text-red-300 border-red-500/35',
    cardBg: 'bg-red-500/10 border-red-500/35',
    text: 'text-red-400',
    dot: 'bg-red-500',
    icon: XCircle,
  };
}

function DetailRow({ title, subtitle, icon: Icon, value, valueColor = 'text-slate-200', children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-white/10 bg-[#121821] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left active:bg-white/[0.03]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-bold text-slate-100">{title}</div>
            {subtitle && <div className="truncate text-[11px] text-slate-400">{subtitle}</div>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-bold font-num ${valueColor}`}>{value}</span>
          {open ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </div>
      </button>
      {open && (
        <div className="border-t border-white/8 px-3.5 pb-4 pt-3.5 space-y-3">{children}</div>
      )}
    </div>
  );
}

export default function EvaluateTab({
  product,
  result,
  settings,
  onChangeProduct,
  onSaveProduct,
  onResetNewProduct,
  onGoToSettings,
  onGoToSimulate,
}) {
  const [suggestedModalOpen, setSuggestedModalOpen] = useState(false);

  const sem = getSemaforoStyles(result.semaforo.status);
  const SemIcon = sem.icon;

  const updateField = (field, value) => {
    onChangeProduct({ ...product, [field]: value });
  };

  // Al cambiar entre "Por Caja/Lote" y "Por Unidad", convertimos automáticamente el monto
  const handleSwitchModoCompra = (nextMode) => {
    if (product.modoCompra === nextMode) return;
    const qty = Math.max(1, toNumber(product.cantidadUnidadesLote, 1));
    if (nextMode === 'LOTE') {
      const unitVal = toNumber(product.costoCompraInput, 0);
      const totalLote = +(unitVal * qty).toFixed(2);
      onChangeProduct({
        ...product,
        modoCompra: 'LOTE',
        costoLoteInput: totalLote > 0 ? String(totalLote) : '',
      });
    } else {
      const loteVal = toNumber(product.costoLoteInput, 0);
      const perUnit = +(loteVal / qty).toFixed(2);
      onChangeProduct({
        ...product,
        modoCompra: 'UNIDAD',
        costoCompraInput: perUnit > 0 ? String(perUnit) : '',
      });
    }
  };

  // Chips de precio sugerido instantáneo (20%, 25%, 30%)
  const quickSuggestions = useMemo(() => {
    return [20, 25, 30].map((pct) => ({
      pct,
      calc: calculateSuggestedPrice(product, settings, pct),
    }));
  }, [product, settings]);

  const isLote = product.modoCompra !== 'UNIDAD';
  const currPrefix = product.monedaCosto === 'USD' ? 'US$' : 'S/';

  return (
    <div className="pb-6">
      {/* BARRA FLOTANTE SUPERIOR EN TIEMPO REAL */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0f14]/95 backdrop-blur-md">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${sem.dot}`} />
              <h1 className="truncate text-sm font-extrabold tracking-tight text-slate-100">
                RentabilidadPro
              </h1>
              <span
                className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${sem.pillBg}`}
              >
                {result.semaforo.label}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onResetNewProduct}
                title="Nuevo producto"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#121821] text-slate-400 hover:text-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                id="header-save-btn"
                type="button"
                onClick={onSaveProduct}
                className="flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-300 border border-emerald-500/30 active:scale-95"
              >
                <Save className="h-3.5 w-3.5" />
                {product.id ? 'Actualizar' : 'Guardar'}
              </button>
            </div>
          </div>

          {/* Ganancia y Margen siempre visibles */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#121821] border border-white/8 px-3 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Ganancia líquida / und
              </div>
              <div className={`text-xl font-extrabold font-num leading-tight mt-0.5 ${sem.text}`}>
                {formatPEN(result.gananciaLiquidaUnit)}
              </div>
            </div>
            <div className="rounded-xl bg-[#121821] border border-white/8 px-3 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Margen líquido
              </div>
              <div className="flex items-baseline justify-between gap-1 mt-0.5">
                <span className={`text-xl font-extrabold font-num leading-tight ${sem.text}`}>
                  {formatPct(result.margenLiquidoPct)}
                </span>
                <span className="text-[11px] font-semibold text-slate-400 font-num">
                  ROI {formatPct(result.roiLotePct, 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 pt-3.5 space-y-3.5">
        {/* ==================== BLOQUE RÁPIDO: COMPRA (CAJA) + VENTA (PVP) ==================== */}
        <section className="rounded-2xl border border-white/12 bg-[#121821] p-4 space-y-3.5">
          {/* Nombre opcional en 1 sola línea discreta */}
          <input
            id="product-name-input"
            type="text"
            value={product.nombre || ''}
            onChange={(e) => updateField('nombre', e.target.value)}
            placeholder="Nombre del producto (ej. Termo Acero x36)"
            className="w-full min-h-[42px] rounded-xl border border-white/10 bg-[#0d131b] px-3 text-sm font-semibold text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />

          {/* Selector Por Caja/Lote vs Por Unidad + S/ o USD */}
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-2 rounded-xl bg-[#0d131b] p-1 border border-white/10 flex-1">
              <button
                id="mode-lote-btn"
                type="button"
                onClick={() => handleSwitchModoCompra('LOTE')}
                className={`min-h-[36px] rounded-lg px-2 text-xs font-bold transition-colors ${
                  isLote ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Por Caja / Lote
              </button>
              <button
                id="mode-unidad-btn"
                type="button"
                onClick={() => handleSwitchModoCompra('UNIDAD')}
                className={`min-h-[36px] rounded-lg px-2 text-xs font-bold transition-colors ${
                  !isLote ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Por Unidad
              </button>
            </div>

            <div className="grid grid-cols-2 rounded-xl bg-[#0d131b] p-1 border border-white/10 shrink-0">
              {['PEN', 'USD'].map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => updateField('monedaCosto', curr)}
                  className={`min-h-[36px] rounded-lg px-2.5 text-xs font-bold ${
                    product.monedaCosto === curr
                      ? 'bg-slate-200 text-slate-950'
                      : 'text-slate-400'
                  }`}
                >
                  {curr === 'PEN' ? 'S/' : '$'}
                </button>
              ))}
            </div>
          </div>

          {/* 2 Inputs principales de compra */}
          <div className="grid grid-cols-2 gap-3">
            {isLote ? (
              <NumericInput
                id="costo-lote-input"
                label="Precio total de la caja"
                value={product.costoLoteInput}
                onChange={(val) => updateField('costoLoteInput', val)}
                prefix={currPrefix}
                placeholder="1224"
              />
            ) : (
              <NumericInput
                id="costo-compra-input"
                label="Costo por unidad"
                value={product.costoCompraInput}
                onChange={(val) => updateField('costoCompraInput', val)}
                prefix={currPrefix}
                placeholder="34"
              />
            )}

            <NumericInput
              id="cantidad-lote-input"
              label="Unidades en caja"
              value={product.cantidadUnidadesLote}
              onChange={(val) => updateField('cantidadUnidadesLote', val)}
              suffix="und"
              inputMode="numeric"
              placeholder="36"
            />
          </div>

          {product.monedaCosto === 'USD' && (
            <NumericInput
              id="tipo-cambio-input"
              label="Tipo de cambio (USD → S/)"
              value={product.tipoCambio}
              onChange={(val) => updateField('tipoCambio', val)}
              prefix="S/"
              placeholder="3.75"
            />
          )}

          {/* Resumen instantáneo del costo unitario / total caja */}
          <div className="flex items-center justify-between gap-2 rounded-xl bg-sky-500/10 border border-sky-500/25 px-3.5 py-2.5">
            <span className="text-xs font-semibold text-sky-200">
              {isLote ? 'Cada unidad te sale a:' : 'Total de la caja:'}
            </span>
            <span className="text-base font-extrabold text-sky-300 font-num">
              {isLote
                ? `${formatPEN(result.costoCompraUnit)} / und`
                : formatPEN(result.costoCompraLotePEN)}
            </span>
          </div>

          {/* Input 3: Precio de Venta (PVP) + Sugeridos en 1 toque */}
          <div className="pt-1 border-t border-white/8 space-y-2.5">
            <NumericInput
              id="precio-venta-input"
              label="¿A cuánto lo vendes? (Precio al cliente)"
              hint={
                result.descuentoUnitario > 0
                  ? `Real: ${formatPEN(result.ingresoReal)}`
                  : 'Por unidad'
              }
              value={product.precioVenta}
              onChange={(val) => updateField('precioVenta', val)}
              prefix="S/"
              highlight
              placeholder="99"
            />

            {/* Sugeridos instantáneos según margen deseado */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                <span>Toca un margen para llenar el PVP sugerido:</span>
                <button
                  id="open-suggested-price-btn"
                  type="button"
                  onClick={() => setSuggestedModalOpen(true)}
                  className="font-bold text-emerald-400 hover:underline flex items-center gap-0.5"
                >
                  <Sparkles className="h-3 w-3" /> Otro %
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {quickSuggestions.map(({ pct, calc }) => (
                  <button
                    key={pct}
                    type="button"
                    disabled={!calc.ok}
                    onClick={() =>
                      calc.ok && updateField('precioVenta', String(calc.precioSugeridoRedondeado))
                    }
                    className="rounded-xl border border-white/10 bg-[#0d131b] px-2 py-2 text-center hover:border-emerald-500/50 active:scale-95 disabled:opacity-40"
                  >
                    <div className="text-[10px] font-bold text-emerald-400">Ganar {pct}%</div>
                    <div className="text-xs font-extrabold text-slate-100 font-num">
                      {calc.ok ? `S/ ${calc.precioSugeridoRedondeado}` : '—'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3 Toggles rápidos de 1 toque para lo que más cambia el margen en Perú */}
          <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-white/8">
            <button
              type="button"
              onClick={() =>
                updateField(
                  'modalidadPago',
                  product.modalidadPago === 'CONTRAENTREGA' ? 'PREPAGO' : 'CONTRAENTREGA'
                )
              }
              className={`rounded-xl border px-2 py-2 text-center transition-colors ${
                product.modalidadPago === 'CONTRAENTREGA'
                  ? 'border-rose-500/40 bg-rose-500/12 text-rose-300'
                  : 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
              }`}
            >
              <div className="text-[10px] font-semibold opacity-80">Cobro</div>
              <div className="text-[11px] font-extrabold truncate">
                {product.modalidadPago === 'CONTRAENTREGA' ? 'Contraentrega' : 'Yape / Plin'}
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                updateField(
                  'deliveryAsumidoUnit',
                  toNumber(product.deliveryAsumidoUnit) > 0 ? '0' : '10'
                )
              }
              className={`rounded-xl border px-2 py-2 text-center transition-colors ${
                toNumber(product.deliveryAsumidoUnit) === 0
                  ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
                  : 'border-orange-500/35 bg-orange-500/12 text-orange-300'
              }`}
            >
              <div className="text-[10px] font-semibold opacity-80">Delivery</div>
              <div className="text-[11px] font-extrabold truncate font-num">
                {toNumber(product.deliveryAsumidoUnit) === 0
                  ? 'Paga cliente'
                  : `Asumo S/ ${toNumber(product.deliveryAsumidoUnit)}`}
              </div>
            </button>

            <button
              type="button"
              onClick={() => updateField('conFactura', !product.conFactura)}
              className={`rounded-xl border px-2 py-2 text-center transition-colors ${
                product.conFactura
                  ? 'border-amber-400/40 bg-amber-400/12 text-amber-300'
                  : 'border-white/12 bg-[#0d131b] text-slate-300'
              }`}
            >
              <div className="text-[10px] font-semibold opacity-80">{result.regimen}</div>
              <div className="text-[11px] font-extrabold truncate">
                {product.regimen === 'NRUS'
                  ? `Cuota S/ ${result.cuotaNrus}`
                  : product.conFactura
                  ? 'Con factura'
                  : 'Sin factura'}
              </div>
            </button>
          </div>
        </section>

        {/* ==================== RESULTADO INMEDIATO (SEMÁFORO + CAJA) ==================== */}
        <section id="results-panel" className="space-y-3">
          <div className={`rounded-2xl border p-4 ${sem.cardBg}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black/30 ${sem.text}`}
                >
                  <SemIcon className="h-6 w-6" strokeWidth={2.2} />
                </div>
                <div>
                  <div className={`text-xl font-extrabold leading-tight ${sem.text}`}>
                    {result.semaforo.label}
                  </div>
                  <div className="text-xs text-slate-300">{result.semaforo.sublabel}</div>
                </div>
              </div>
              <div className="text-right font-num">
                <div className={`text-2xl font-extrabold ${sem.text}`}>
                  {formatPct(result.margenLiquidoPct)}
                </div>
                <div className="text-xs font-semibold text-slate-200">
                  {formatPEN(result.gananciaLiquidaUnit)}/und
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5 text-[10px] font-semibold">
              <div
                className={`rounded-lg py-1 text-center ${
                  result.semaforo.status === 'rojo'
                    ? 'bg-red-500 text-white'
                    : 'bg-black/25 text-slate-400'
                }`}
              >
                &lt; 10% No viable
              </div>
              <div
                className={`rounded-lg py-1 text-center ${
                  result.semaforo.status === 'amarillo'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-black/25 text-slate-400'
                }`}
              >
                10%–18% Ajustado
              </div>
              <div
                className={`rounded-lg py-1 text-center ${
                  result.semaforo.status === 'verde'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-black/25 text-slate-400'
                }`}
              >
                &gt; 18% Rentable
              </div>
            </div>
          </div>

          {/* 4 KPIs de la caja */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-white/10 bg-[#121821] p-3.5">
              <div className="text-[11px] font-semibold text-slate-400">
                Ganancia total ({result.cantidadUnidadesLote || 1} und)
              </div>
              <div className={`mt-1 text-xl font-extrabold font-num ${sem.text}`}>
                {formatPEN(result.gananciaTotalLote, 0)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400 font-num">
                {formatPEN(result.gananciaLiquidaUnit)} por unidad
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121821] p-3.5">
              <div className="text-[11px] font-semibold text-slate-400">ROI de la caja</div>
              <div
                className={`mt-1 text-xl font-extrabold font-num ${
                  result.roiLotePct > 0 ? 'text-sky-400' : 'text-red-400'
                }`}
              >
                {formatPct(result.roiLotePct, 1)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400 font-num">
                Inversión: {formatPEN(result.inversionLote, 0)}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121821] p-3.5">
              <div className="text-[11px] font-semibold text-slate-400">Recuperas tu caja en</div>
              <div className="mt-1 text-xl font-extrabold text-slate-100 font-num">
                {result.puntoEquilibrioUnidades !== null
                  ? `${result.puntoEquilibrioUnidades} und`
                  : 'Inviable'}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400 font-num">
                {result.puntoEquilibrioUnidades !== null
                  ? `De ${result.cantidadUnidadesLote || 1} und totales`
                  : 'No cubre costos'}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121821] p-3.5">
              <div className="text-[11px] font-semibold text-slate-400">Costo total / und</div>
              <div className="mt-1 text-xl font-extrabold text-slate-100 font-num">
                {formatPEN(result.costoTotalUnit)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400 font-num">
                Compra {formatPEN(result.costoLanded)} + gastos
              </div>
            </div>
          </div>
        </section>

        {/* ==================== AJUSTE FINO DE COSTOS (COLAPSADOS POR DEFECTO) ==================== */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Ajustar costos detallados (toca para editar)
            </h2>
          </div>

          {/* 1. Flete de caja + Descuento + Categoría */}
          <DetailRow
            title="Flete de compra y Descuento"
            subtitle={`Flete caja ${formatPEN(result.fleteTotalLote)} · Desc. ${formatPEN(result.descuentoUnitario)}`}
            icon={Tag}
            value={
              result.fleteCompraUnit + result.descuentoUnitario > 0
                ? `-${formatPEN(result.fleteCompraUnit + result.descuentoUnitario)}/u`
                : 'S/ 0.00'
            }
            valueColor="text-sky-400"
          >
            <div className="grid grid-cols-2 gap-3">
              <NumericInput
                id="flete-lote-input"
                label="Flete total caja"
                value={product.fleteTotalLote}
                onChange={(val) => updateField('fleteTotalLote', val)}
                prefix="S/"
              />
              <NumericInput
                id="descuento-input"
                label="Descuento al cliente"
                value={product.descuentoUnitario}
                onChange={(val) => updateField('descuentoUnitario', val)}
                prefix="S/"
              />
            </div>
            <input
              id="product-category-input"
              type="text"
              value={product.categoria || ''}
              onChange={(e) => updateField('categoria', e.target.value)}
              placeholder="Categoría (opcional, ej. Hogar, Tech)"
              className="w-full min-h-[44px] rounded-xl border border-white/12 bg-[#0d131b] px-3 text-xs font-medium text-slate-200 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </DetailRow>

          {/* 2. Venta, Delivery y Ads */}
          <DetailRow
            title="Delivery, Empaque, Pasarela y Ads"
            subtitle={`Deliv. ${formatPEN(result.deliveryAsumidoUnit)} · CPA ${formatPEN(result.cpaPublicidadUnit)} · Emp. ${formatPEN(result.empaqueUnit)}`}
            icon={Truck}
            value={`-${formatPEN(result.totalVariablesVenta)}`}
            valueColor="text-orange-400"
          >
            <div className="grid grid-cols-2 gap-3">
              <NumericInput
                id="empaque-input"
                label="Empaque unit."
                value={product.empaqueUnit}
                onChange={(val) => updateField('empaqueUnit', val)}
                prefix="S/"
              />
              <NumericInput
                id="delivery-input"
                label="Delivery asumido"
                value={product.deliveryAsumidoUnit}
                onChange={(val) => updateField('deliveryAsumidoUnit', val)}
                prefix="S/"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumericInput
                id="pasarela-input"
                label="Pasarela (%)"
                hint="× 1.18 IGV"
                value={product.porcentajePasarela}
                onChange={(val) => updateField('porcentajePasarela', val)}
                suffix="%"
              />
              <NumericInput
                id="cpa-input"
                label="CPA Publicidad"
                value={product.cpaPublicidadUnit}
                onChange={(val) => updateField('cpaPublicidadUnit', val)}
                prefix="S/"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => updateField('porcentajePasarela', '0')}
                  className="rounded-lg border border-white/10 bg-[#0d131b] px-2.5 py-1 text-[11px] text-slate-300"
                >
                  0% Yape/Plin
                </button>
                <button
                  type="button"
                  onClick={() => updateField('porcentajePasarela', '3.99')}
                  className="rounded-lg border border-white/10 bg-[#0d131b] px-2.5 py-1 text-[11px] text-slate-300"
                >
                  3.99% Tarjeta
                </button>
              </div>
              <span className="text-slate-400 font-num">
                Comisión: {formatPEN(result.comisionCobro)}
              </span>
            </div>
          </DetailRow>

          {/* 3. Costos Ocultos */}
          <DetailRow
            title="Costos Ocultos (Rechazo y Merma)"
            subtitle={
              product.modalidadPago === 'CONTRAENTREGA'
                ? `Rechazo ${result.tasaRechazoPct}% (+${formatPEN(result.sobrecostoRechazo)}) · Merma ${result.porcentajeMerma}%`
                : `Prepago (0% rechazo) · Merma ${result.porcentajeMerma}%`
            }
            icon={ShieldAlert}
            value={`-${formatPEN(result.totalCostosOcultos)}`}
            valueColor="text-rose-400"
          >
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0d131b] p-1 border border-white/10">
              <button
                id="btn-pago-prepago"
                type="button"
                onClick={() => updateField('modalidadPago', 'PREPAGO')}
                className={`min-h-[40px] rounded-lg text-xs font-bold ${
                  product.modalidadPago === 'PREPAGO'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400'
                }`}
              >
                Prepago (Yape/Plin)
              </button>
              <button
                id="btn-pago-contraentrega"
                type="button"
                onClick={() => updateField('modalidadPago', 'CONTRAENTREGA')}
                className={`min-h-[40px] rounded-lg text-xs font-bold ${
                  product.modalidadPago === 'CONTRAENTREGA'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-400'
                }`}
              >
                Contraentrega
              </button>
            </div>

            {product.modalidadPago === 'CONTRAENTREGA' && (
              <div className="grid grid-cols-2 gap-3">
                <NumericInput
                  id="tasa-rechazo-input"
                  label="Tasa rechazo"
                  value={product.tasaRechazoPct}
                  onChange={(val) => updateField('tasaRechazoPct', val)}
                  suffix="%"
                />
                <NumericInput
                  id="costo-retorno-input"
                  label="Retorno courier"
                  value={product.costoRetornoCourier}
                  onChange={(val) => updateField('costoRetornoCourier', val)}
                  prefix="S/"
                />
              </div>
            )}

            <NumericInput
              id="merma-input"
              label="Reserva merma / garantía (%)"
              hint={`= ${formatPEN(result.reservaMermaGarantia)}/und`}
              value={product.porcentajeMerma}
              onChange={(val) => updateField('porcentajeMerma', val)}
              suffix="%"
            />
          </DetailRow>

          {/* 4. Impuestos Perú */}
          <DetailRow
            title={`Impuestos SUNAT (${result.regimen})`}
            subtitle={
              product.regimen === 'NRUS'
                ? `Cuota S/ ${result.cuotaNrus} ÷ ${result.metaUnidadesMensuales} und`
                : `IGV pagar ${formatPEN(result.igvPorPagar)} + Renta ${formatPEN(result.rentaMensual)}`
            }
            icon={Landmark}
            value={`-${formatPEN(result.impuestoUnit)}`}
            valueColor="text-amber-400"
          >
            <div className="grid grid-cols-4 gap-1.5">
              {TAX_REGIMES.map((r) => (
                <button
                  key={r.id}
                  id={`regime-btn-${r.id}`}
                  type="button"
                  onClick={() => updateField('regimen', r.id)}
                  className={`min-h-[40px] rounded-xl text-xs font-bold border ${
                    product.regimen === r.id
                      ? 'border-amber-400 bg-amber-400 text-slate-950'
                      : 'border-white/10 bg-[#0d131b] text-slate-300'
                  }`}
                >
                  {r.shortLabel}
                </button>
              ))}
            </div>

            {product.regimen === 'NRUS' ? (
              <div className="flex items-center justify-between rounded-xl bg-[#0d131b] p-3 border border-white/8">
                <span className="text-xs font-semibold text-slate-200">Cuota mensual NRUS</span>
                <div className="flex gap-1.5">
                  {[20, 50].map((cuota) => (
                    <button
                      key={cuota}
                      type="button"
                      onClick={() => updateField('cuotaNrus', cuota)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold font-num ${
                        Number(product.cuotaNrus) === cuota
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-white/5 text-slate-300'
                      }`}
                    >
                      S/ {cuota}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-xl bg-[#0d131b] p-3 border border-white/10">
                  <div>
                    <div className="text-xs font-bold text-slate-100">
                      ¿El proveedor me da factura?
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {product.conFactura
                        ? `Crédito fiscal: -${formatPEN(result.creditoFiscal)}`
                        : 'Sin factura: pagas IGV íntegro'}
                    </div>
                  </div>
                  <button
                    id="switch-con-factura"
                    type="button"
                    role="switch"
                    aria-checked={Boolean(product.conFactura)}
                    onClick={() => updateField('conFactura', !product.conFactura)}
                    className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${
                      product.conFactura ? 'bg-emerald-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                        product.conFactura ? 'translate-x-7' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}
          </DetailRow>

          {/* 5. Gastos fijos prorrateados */}
          <div className="rounded-2xl border border-white/10 bg-[#121821] px-3.5 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300">
                <Building2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-slate-100">Gastos Fijos Prorrateados</div>
                <div className="text-[11px] text-slate-400 font-num">
                  {formatPEN(result.totalGastosFijosMensuales)} ÷ {result.metaUnidadesMensuales} und
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xs font-bold text-slate-200 font-num">
                -{formatPEN(result.gastoFijoUnit)}
              </div>
              <button
                type="button"
                onClick={onGoToSettings}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-400"
              >
                Editar <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </section>

        {/* ACCIONES Y GRÁFICO RECHARTS */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            id="save-product-btn"
            type="button"
            onClick={onSaveProduct}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-3 text-sm font-extrabold text-slate-950 active:scale-[0.98]"
          >
            <Save className="h-4 w-4" />
            {product.id ? 'Actualizar' : 'Guardar Producto'}
          </button>
          <button
            type="button"
            onClick={onGoToSimulate}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#121821] px-3 text-sm font-bold text-amber-300 active:scale-[0.98]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Simular Estrés
          </button>
        </div>

        <CostBreakdownChart result={result} />
      </main>

      <SuggestedPriceModal
        isOpen={suggestedModalOpen}
        onClose={() => setSuggestedModalOpen(false)}
        product={product}
        settings={settings}
        onApplyPrice={(newPrice) => updateField('precioVenta', newPrice)}
      />
    </div>
  );
}
