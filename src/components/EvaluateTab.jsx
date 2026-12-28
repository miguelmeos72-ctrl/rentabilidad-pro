import React, { useState, useMemo } from 'react';
import {
  Truck,
  Megaphone,
  Package,
  ShieldAlert,
  Landmark,
  Building2,
  Tag,
  Sparkles,
  Save,
  RotateCcw,
  ArrowRight,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sprout,
  Briefcase,
} from 'lucide-react';
import NumericInput from './NumericInput';
import CostBreakdownChart from './CostBreakdownChart';
import SuggestedPriceModal from './SuggestedPriceModal';
import ThemeSelector from './ThemeSelector';
import {
  TAX_REGIMES,
  calculateSuggestedPrice,
  formatPEN,
  formatPct,
  toNumber,
} from '../utils/finance';

// Paleta diferencial clara por ítem: Naranja, Lila, Verde, Amarillo (+ Rosa / Celeste)
const ITEM_THEMES = {
  naranja: {
    bar: 'bg-orange-400',
    cardOn: 'border-orange-400/45 bg-orange-500/[0.08]',
    cardOff: 'border-orange-500/20 bg-[#121821]',
    iconOn: 'bg-orange-500/20 text-orange-300 border border-orange-400/35',
    iconOff: 'bg-orange-500/10 text-orange-400/75 border border-orange-500/20',
    title: 'text-orange-200',
    amount: 'text-orange-300',
    switchBg: 'bg-orange-500',
    bodyBg: 'bg-orange-950/20 border-orange-400/20',
  },
  lila: {
    bar: 'bg-purple-400',
    cardOn: 'border-purple-400/45 bg-purple-500/[0.10]',
    cardOff: 'border-purple-500/20 bg-[#121821]',
    iconOn: 'bg-purple-500/20 text-purple-300 border border-purple-400/35',
    iconOff: 'bg-purple-500/10 text-purple-400/75 border border-purple-500/20',
    title: 'text-purple-200',
    amount: 'text-purple-300',
    switchBg: 'bg-purple-500',
    bodyBg: 'bg-purple-950/20 border-purple-400/20',
  },
  verde: {
    bar: 'bg-emerald-400',
    cardOn: 'border-emerald-400/45 bg-emerald-500/[0.09]',
    cardOff: 'border-emerald-500/20 bg-[#121821]',
    iconOn: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35',
    iconOff: 'bg-emerald-500/10 text-emerald-400/75 border border-emerald-500/20',
    title: 'text-emerald-200',
    amount: 'text-emerald-300',
    switchBg: 'bg-emerald-500',
    bodyBg: 'bg-emerald-950/20 border-emerald-400/20',
  },
  amarillo: {
    bar: 'bg-yellow-400',
    cardOn: 'border-yellow-400/45 bg-yellow-500/[0.08]',
    cardOff: 'border-yellow-500/20 bg-[#121821]',
    iconOn: 'bg-yellow-400/20 text-yellow-300 border border-yellow-400/35',
    iconOff: 'bg-yellow-400/10 text-yellow-400/75 border border-yellow-400/20',
    title: 'text-yellow-200',
    amount: 'text-yellow-300',
    switchBg: 'bg-yellow-400',
    bodyBg: 'bg-yellow-950/20 border-yellow-400/20',
  },
  celeste: {
    bar: 'bg-sky-400',
    cardOn: 'border-sky-400/45 bg-sky-500/[0.08]',
    cardOff: 'border-sky-500/20 bg-[#121821]',
    iconOn: 'bg-sky-500/20 text-sky-300 border border-sky-400/35',
    iconOff: 'bg-sky-500/10 text-sky-400/75 border border-sky-500/20',
    title: 'text-sky-200',
    amount: 'text-sky-300',
    switchBg: 'bg-sky-500',
    bodyBg: 'bg-sky-950/20 border-sky-400/20',
  },
};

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
      pillBg: 'bg-yellow-400/15 text-yellow-300 border-yellow-400/40',
      cardBg: 'bg-yellow-400/10 border-yellow-400/35',
      text: 'text-yellow-300',
      dot: 'bg-yellow-400',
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

function ToggleSwitch({ checked, onToggle, id, activeColor = 'bg-emerald-500' }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
        checked ? activeColor : 'bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

function CostSwitchCard({
  id,
  theme = 'verde',
  icon: Icon,
  title,
  onLabel,
  offLabel,
  checked,
  onToggle,
  amountLabel,
  children,
}) {
  const t = ITEM_THEMES[theme] || ITEM_THEMES.verde;

  return (
    <div
      className={`relative rounded-2xl border transition-colors overflow-hidden ${
        checked ? t.cardOn : t.cardOff
      }`}
    >
      {/* Franja lateral de color diferencial para identificar el ítem de un vistazo */}
      <span
        className={`absolute left-0 top-0 bottom-0 w-1.5 ${t.bar} ${
          checked ? 'opacity-100' : 'opacity-45'
        }`}
      />

      <div className="flex items-center justify-between gap-2.5 pl-4 pr-3.5 py-3">
        <div
          onClick={onToggle}
          className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer select-none"
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
              checked ? t.iconOn : t.iconOff
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className={`truncate text-[13px] font-extrabold ${checked ? t.title : 'text-slate-200'}`}>
              {title}
            </div>
            <div
              className={`truncate text-[11px] ${
                checked ? 'text-slate-200' : 'text-slate-400 font-medium'
              }`}
            >
              {checked ? onLabel : offLabel}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`text-xs font-extrabold font-num ${
              checked ? t.amount : 'text-slate-500'
            }`}
          >
            {checked ? amountLabel : 'S/ 0.00'}
          </span>
          <ToggleSwitch id={id} checked={checked} onToggle={onToggle} activeColor={t.switchBg} />
        </div>
      </div>

      {checked && children && (
        <div className={`border-t pl-4 pr-3.5 pb-3.5 pt-3 space-y-3 ${t.bodyBg}`}>
          {children}
        </div>
      )}
    </div>
  );
}

export default function EvaluateTab({
  product,
  result,
  settings,
  themeMode,
  resolvedTheme,
  onChangeThemeMode,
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

  const applyBusinessPreset = (preset) => {
    if (preset === 'inicio') {
      onChangeProduct({
        ...product,
        asumeDelivery: false,
        incluirPublicidad: false,
        incluirEmpaque: true,
        modalidadPago: 'PREPAGO',
        porcentajePasarela: '0',
        incluirMerma: false,
        esFormal: false,
        incluirGastosFijos: false,
      });
    } else {
      onChangeProduct({
        ...product,
        asumeDelivery: true,
        incluirPublicidad: true,
        incluirEmpaque: true,
        modalidadPago: 'CONTRAENTREGA',
        incluirMerma: true,
        esFormal: true,
        regimen:
          product.regimen && product.regimen !== 'INFORMAL'
            ? product.regimen
            : settings.regimenDefault || 'MYPE',
        incluirGastosFijos: true,
      });
    }
  };

  const isInicioProfile =
    !result.esFormal && !result.incluirPublicidad && !result.asumeDelivery;
  const isFormalProfile =
    result.esFormal && result.incluirPublicidad && result.asumeDelivery;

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
      {/* BARRA FLOTANTE SUPERIOR MÓVIL (< 1024px) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0f14]/95 backdrop-blur-md lg:hidden">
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
              <ThemeSelector
                themeMode={themeMode}
                onChangeThemeMode={onChangeThemeMode}
                variant="cycle"
              />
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

      {/* ENCABEZADO ESCRITORIO PC (>= 1024px) */}
      <header className="hidden lg:flex items-center justify-between gap-4 border-b border-white/10 bg-[#0b0f14]/95 px-8 py-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-extrabold tracking-tight text-slate-50">
              Evaluar Rentabilidad
            </h1>
            <span
              className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${sem.pillBg}`}
            >
              {result.semaforo.label}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Ingresa tu caja/lote y PVP a la izquierda; tus márgenes y gráfico se actualizan en vivo a la derecha.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onResetNewProduct}
            className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#121821] px-3.5 py-2.5 text-xs font-bold text-slate-200 hover:border-white/25 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpiar
          </button>
          <button
            type="button"
            onClick={() => setSuggestedModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Precio Sugerido
          </button>
          <button
            id="desktop-save-btn"
            type="button"
            onClick={onSaveProduct}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors"
          >
            <Save className="h-4 w-4" />
            {product.id ? 'Actualizar Producto' : 'Guardar en Catálogo'}
          </button>
        </div>
      </header>

      {/* CUERPO ADAPTATIVO: 1 columna en celular, 2 columnas (7 + 5 sticky) en PC */}
      <main className="px-4 pt-3.5 lg:px-8 lg:pt-6 grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-6 lg:items-start">
        {/* ==================== 1. COMPRA (CAJA) + VENTA (PVP) ==================== */}
        <section className="lg:col-span-7 lg:col-start-1 lg:row-start-1 rounded-2xl border border-white/12 bg-[#121821] p-4 lg:p-5 space-y-3.5">
          <input
            id="product-name-input"
            type="text"
            value={product.nombre || ''}
            onChange={(e) => updateField('nombre', e.target.value)}
            placeholder="Nombre del producto (ej. Termo Acero x36)"
            className="w-full min-h-[42px] rounded-xl border border-white/10 bg-[#0d131b] px-3 text-sm font-semibold text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />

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

          <div className="grid grid-cols-2 gap-3">
            {isLote ? (
              <NumericInput
                id="costo-lote-input"
                label="Precio total caja"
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

          {/* Precio de venta + sugeridos en 1 toque */}
          <div className="pt-1 border-t border-white/8 space-y-2.5">
            <NumericInput
              id="precio-venta-input"
              label="¿A cuánto lo vendes? (PVP al cliente)"
              hint={
                result.descuentoUnitario > 0
                  ? `Real: ${formatPEN(result.ingresoReal)}`
                  : 'Por unidad'
              }
              value={product.precioVenta}
              onChange={(val) => updateField('precioVenta', val)}
              prefix="S/"
              highlight
              placeholder="59"
            />

            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                <span>Sugerido según tus switches activos:</span>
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
                    className="rounded-xl border border-emerald-500/25 bg-[#0d131b] px-2 py-2 text-center hover:border-emerald-400 active:scale-95 disabled:opacity-40"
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
        </section>

        {/* ==================== 2. RESULTADO INMEDIATO (DERECHA STICKY EN PC) ==================== */}
        <section
          id="results-panel"
          className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-6 space-y-3.5"
        >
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
                  <div className="text-xs text-slate-300">
                    {result.esFormal ? `Formal (${result.regimen})` : 'Sin RUC (Recién inicio)'} ·{' '}
                    {result.incluirPublicidad ? 'Con Ads' : 'Orgánico'}
                  </div>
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
                    ? 'bg-yellow-400 text-slate-950'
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

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-emerald-500/20 bg-[#121821] p-3.5">
              <div className="text-[11px] font-semibold text-slate-400">
                Ganancia caja ({result.cantidadUnidadesLote || 1} und)
              </div>
              <div className={`mt-1 text-xl font-extrabold font-num ${sem.text}`}>
                {formatPEN(result.gananciaTotalLote, 0)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400 font-num">
                {formatPEN(result.gananciaLiquidaUnit)} por unidad
              </div>
            </div>

            <div className="rounded-2xl border border-purple-500/20 bg-[#121821] p-3.5">
              <div className="text-[11px] font-semibold text-slate-400">ROI de la caja</div>
              <div
                className={`mt-1 text-xl font-extrabold font-num ${
                  result.roiLotePct > 0 ? 'text-purple-300' : 'text-red-400'
                }`}
              >
                {formatPct(result.roiLotePct, 1)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400 font-num">
                Inversión: {formatPEN(result.inversionLote, 0)}
              </div>
            </div>

            <div className="rounded-2xl border border-orange-500/20 bg-[#121821] p-3.5">
              <div className="text-[11px] font-semibold text-slate-400">Recuperas tu caja en</div>
              <div className="mt-1 text-xl font-extrabold text-orange-300 font-num">
                {result.puntoEquilibrioUnidades !== null
                  ? `${result.puntoEquilibrioUnidades} und`
                  : 'Inviable'}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400 font-num">
                De {result.cantidadUnidadesLote || 1} und totales
              </div>
            </div>

            <div className="rounded-2xl border border-yellow-400/20 bg-[#121821] p-3.5">
              <div className="text-[11px] font-semibold text-slate-400">Costo total / und</div>
              <div className="mt-1 text-xl font-extrabold text-yellow-200 font-num">
                {formatPEN(result.costoTotalUnit)}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400 font-num">
                Compra {formatPEN(result.costoLanded)} + gastos
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="save-product-btn"
              type="button"
              onClick={onSaveProduct}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 active:scale-[0.98]"
            >
              <Save className="h-4 w-4" />
              {product.id ? 'Actualizar' : 'Guardar Producto'}
            </button>
            <button
              type="button"
              onClick={onGoToSimulate}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-purple-400/35 bg-purple-500/12 px-3 text-sm font-bold text-purple-200 hover:bg-purple-500/20 active:scale-[0.98]"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Simular Estrés
            </button>
          </div>

          <CostBreakdownChart result={result} resolvedTheme={resolvedTheme} />
        </section>

        {/* ==================== 3. INTERRUPTORES CON COLORES DIFERENCIALES ==================== */}
        <section className="lg:col-span-7 lg:col-start-1 lg:row-start-2 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Activa solo lo que pagas tú
            </h2>
          </div>

          {/* Perfiles rápidos de 1 toque */}
          <div className="grid grid-cols-2 gap-2">
            <button
              id="preset-inicio-btn"
              type="button"
              onClick={() => applyBusinessPreset('inicio')}
              className={`flex items-center gap-2 rounded-2xl border p-3 text-left transition-colors active:scale-[0.98] ${
                isInicioProfile
                  ? 'border-emerald-400 bg-emerald-500/15'
                  : 'border-emerald-500/20 bg-[#121821]'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isInicioProfile
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-emerald-500/15 text-emerald-400'
                }`}
              >
                <Sprout className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-emerald-200 leading-tight">
                  Recién inicio
                </div>
                <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                  Sin RUC · TikTok orgánico · Cliente paga envío
                </div>
              </div>
            </button>

            <button
              id="preset-formal-btn"
              type="button"
              onClick={() => applyBusinessPreset('formal')}
              className={`flex items-center gap-2 rounded-2xl border p-3 text-left transition-colors active:scale-[0.98] ${
                isFormalProfile
                  ? 'border-yellow-400 bg-yellow-400/15'
                  : 'border-yellow-400/20 bg-[#121821]'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isFormalProfile
                    ? 'bg-yellow-400 text-slate-950'
                    : 'bg-yellow-400/15 text-yellow-300'
                }`}
              >
                <Briefcase className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-yellow-200 leading-tight">
                  Formal + Ads
                </div>
                <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                  SUNAT · Ads pagados · Delivery y Contraentrega
                </div>
              </div>
            </button>
          </div>

          {/* 1. ENVÍO / DELIVERY — NARANJA */}
          <CostSwitchCard
            id="switch-delivery"
            theme="naranja"
            icon={Truck}
            title="Envío / Delivery"
            onLabel="Yo asumo el envío (Envío gratis)"
            offLabel="Cliente paga su envío"
            checked={result.asumeDelivery}
            onToggle={() => updateField('asumeDelivery', !result.asumeDelivery)}
            amountLabel={`-${formatPEN(result.deliveryAsumidoUnit)}`}
          >
            <NumericInput
              id="delivery-input"
              label="Costo de delivery que asumes"
              value={product.deliveryAsumidoUnit}
              onChange={(val) => updateField('deliveryAsumidoUnit', val)}
              prefix="S/"
            />
            <div className="grid grid-cols-4 gap-1.5">
              {[8, 10, 12, 15].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => updateField('deliveryAsumidoUnit', String(v))}
                  className={`rounded-lg py-1.5 text-xs font-bold font-num border ${
                    toNumber(product.deliveryAsumidoUnit) === v
                      ? 'border-orange-400 bg-orange-500 text-slate-950'
                      : 'border-orange-500/25 bg-[#0d131b] text-orange-200'
                  }`}
                >
                  S/ {v}
                </button>
              ))}
            </div>
          </CostSwitchCard>

          {/* 2. PUBLICIDAD (ADS) — LILA */}
          <CostSwitchCard
            id="switch-publicidad"
            theme="lila"
            icon={Megaphone}
            title="Publicidad pagada (Ads)"
            onLabel="Pauta en Meta / TikTok Ads"
            offLabel="Orgánico (TikTok / Reels propio)"
            checked={result.incluirPublicidad}
            onToggle={() => updateField('incluirPublicidad', !result.incluirPublicidad)}
            amountLabel={`-${formatPEN(result.cpaPublicidadUnit)}`}
          >
            <NumericInput
              id="cpa-input"
              label="Costo por venta en anuncios (CPA)"
              value={product.cpaPublicidadUnit}
              onChange={(val) => updateField('cpaPublicidadUnit', val)}
              prefix="S/"
            />
            <div className="grid grid-cols-4 gap-1.5">
              {[8, 12, 18, 25].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => updateField('cpaPublicidadUnit', String(v))}
                  className={`rounded-lg py-1.5 text-xs font-bold font-num border ${
                    toNumber(product.cpaPublicidadUnit) === v
                      ? 'border-purple-400 bg-purple-400 text-slate-950'
                      : 'border-purple-400/25 bg-[#0d131b] text-purple-200'
                  }`}
                >
                  S/ {v}
                </button>
              ))}
            </div>
          </CostSwitchCard>

          {/* 3. EMPAQUE ADICIONAL — VERDE */}
          <CostSwitchCard
            id="switch-empaque"
            theme="verde"
            icon={Package}
            title="Empaque adicional"
            onLabel="Bolsa, caja, cinta o sticker"
            offLabel="Sin empaque extra"
            checked={result.incluirEmpaque}
            onToggle={() => updateField('incluirEmpaque', !result.incluirEmpaque)}
            amountLabel={`-${formatPEN(result.empaqueUnit)}`}
          >
            <NumericInput
              id="empaque-input"
              label="Costo de empaque por pedido"
              value={product.empaqueUnit}
              onChange={(val) => updateField('empaqueUnit', val)}
              prefix="S/"
            />
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => updateField('empaqueUnit', String(v))}
                  className={`rounded-lg py-1.5 text-xs font-bold font-num border ${
                    toNumber(product.empaqueUnit) === v
                      ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                      : 'border-emerald-500/25 bg-[#0d131b] text-emerald-200'
                  }`}
                >
                  S/ {v}
                </button>
              ))}
            </div>
          </CostSwitchCard>

          {/* 4. IMPUESTOS (SUNAT) — AMARILLO */}
          <CostSwitchCard
            id="switch-formal"
            theme="amarillo"
            icon={Landmark}
            title="Impuestos (SUNAT)"
            onLabel={
              result.regimen === 'NRUS'
                ? `Formal · NRUS (S/ ${result.cuotaNrus}/mes)`
                : `Formal · ${result.regimen} (${result.conFactura ? 'Con factura' : 'Sin factura'})`
            }
            offLabel="Sin RUC (Recién inicio — Informal)"
            checked={result.esFormal}
            onToggle={() => updateField('esFormal', !result.esFormal)}
            amountLabel={`-${formatPEN(result.impuestoUnit)}`}
          >
            <div className="grid grid-cols-4 gap-1.5">
              {TAX_REGIMES.map((r) => (
                <button
                  key={r.id}
                  id={`regime-btn-${r.id}`}
                  type="button"
                  onClick={() => updateField('regimen', r.id)}
                  className={`min-h-[38px] rounded-xl text-xs font-bold border ${
                    result.regimen === r.id
                      ? 'border-yellow-400 bg-yellow-400 text-slate-950'
                      : 'border-yellow-400/25 bg-[#0d131b] text-yellow-100'
                  }`}
                >
                  {r.shortLabel}
                </button>
              ))}
            </div>

            {result.regimen === 'NRUS' ? (
              <div className="flex items-center justify-between rounded-xl bg-[#0d131b] p-3 border border-yellow-400/20">
                <div>
                  <div className="text-xs font-semibold text-slate-200">Cuota mensual NRUS</div>
                  <div className="text-[11px] text-slate-400">
                    ÷ {result.metaUnidadesMensuales} und/mes
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[20, 50].map((cuota) => (
                    <button
                      key={cuota}
                      type="button"
                      onClick={() => updateField('cuotaNrus', cuota)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold font-num ${
                        Number(product.cuotaNrus) === cuota
                          ? 'bg-yellow-400 text-slate-950'
                          : 'bg-white/5 text-slate-300'
                      }`}
                    >
                      S/ {cuota}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[#0d131b] p-3 border border-yellow-400/20">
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
                  <ToggleSwitch
                    id="switch-con-factura"
                    checked={Boolean(product.conFactura)}
                    onToggle={() => updateField('conFactura', !product.conFactura)}
                    activeColor="bg-yellow-400"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#0d131b] p-2.5 text-center border border-yellow-400/15 font-num">
                  <div>
                    <div className="text-[10px] text-slate-400">IGV venta</div>
                    <div className="text-xs font-bold">{formatPEN(result.igvVenta)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">IGV a pagar</div>
                    <div className="text-xs font-bold text-yellow-300">
                      {formatPEN(result.igvPorPagar)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">
                      Renta {(result.tasaRenta * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs font-bold text-yellow-300">
                      {formatPEN(result.rentaMensual)}
                    </div>
                  </div>
                </div>
              </>
            )}
          </CostSwitchCard>

          {/* 5. COBRO Y RIESGOS — ROSA */}
          <div className="relative rounded-2xl border border-rose-400/30 bg-[#121821] pl-4 pr-3.5 py-3.5 space-y-3 overflow-hidden">
            <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-rose-400" />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300 border border-rose-400/35">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[13px] font-extrabold text-rose-200">
                    Cobro, Contraentrega y Merma
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {result.modalidadPago === 'CONTRAENTREGA'
                      ? `Contraentrega (${result.tasaRechazoPct}% rechazo)`
                      : 'Prepago Yape / Plin (0% rechazo)'}
                  </div>
                </div>
              </div>
              <span className="text-xs font-extrabold font-num text-rose-300">
                {result.totalCostosOcultos + result.comisionCobro > 0
                  ? `-${formatPEN(result.totalCostosOcultos + result.comisionCobro)}`
                  : 'S/ 0.00'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0d131b] p-1 border border-white/10">
              <button
                id="btn-pago-prepago"
                type="button"
                onClick={() => updateField('modalidadPago', 'PREPAGO')}
                className={`min-h-[38px] rounded-lg text-xs font-bold ${
                  product.modalidadPago !== 'CONTRAENTREGA'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400'
                }`}
              >
                Yape / Plin (Prepago)
              </button>
              <button
                id="btn-pago-contraentrega"
                type="button"
                onClick={() => updateField('modalidadPago', 'CONTRAENTREGA')}
                className={`min-h-[38px] rounded-lg text-xs font-bold ${
                  product.modalidadPago === 'CONTRAENTREGA'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-400'
                }`}
              >
                Contraentrega
              </button>
            </div>

            {product.modalidadPago === 'CONTRAENTREGA' && (
              <div className="space-y-2.5 rounded-xl border border-rose-400/30 bg-rose-500/[0.08] p-3">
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
                <div className="flex justify-between text-xs">
                  <span className="text-rose-200/80">Sobrecosto real por venta efectiva</span>
                  <span className="font-bold text-rose-300 font-num">
                    +{formatPEN(result.sobrecostoRechazo)}/und
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/8">
              <button
                type="button"
                onClick={() =>
                  updateField(
                    'porcentajePasarela',
                    toNumber(product.porcentajePasarela) > 0 ? '0' : '3.99'
                  )
                }
                className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                  toNumber(product.porcentajePasarela) > 0
                    ? 'border-orange-400/50 bg-orange-500/15'
                    : 'border-white/10 bg-[#0d131b]'
                }`}
              >
                <div className="text-[10px] text-slate-400">Pasarela tarjeta</div>
                <div className="text-xs font-bold text-slate-100 font-num">
                  {toNumber(product.porcentajePasarela) > 0
                    ? `${product.porcentajePasarela}% (-${formatPEN(result.comisionCobro)})`
                    : '0% (Yape/Efectivo)'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => updateField('incluirMerma', !result.incluirMerma)}
                className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                  result.incluirMerma
                    ? 'border-purple-400/50 bg-purple-500/15'
                    : 'border-white/10 bg-[#0d131b]'
                }`}
              >
                <div className="text-[10px] text-slate-400">Reserva merma / garantía</div>
                <div className="text-xs font-bold text-slate-100 font-num">
                  {result.incluirMerma
                    ? `${product.porcentajeMerma || 3}% (-${formatPEN(result.reservaMermaGarantia)})`
                    : 'Desactivada (0%)'}
                </div>
              </button>
            </div>
          </div>

          {/* 6. GASTOS FIJOS — LILA */}
          <CostSwitchCard
            id="switch-gastos-fijos"
            theme="lila"
            icon={Building2}
            title="Gastos fijos del negocio"
            onLabel={`${formatPEN(result.totalGastosFijosMensuales)} ÷ ${result.metaUnidadesMensuales} und`}
            offLabel="No prorratear (inicio desde casa)"
            checked={result.incluirGastosFijos}
            onToggle={() => updateField('incluirGastosFijos', !result.incluirGastosFijos)}
            amountLabel={`-${formatPEN(result.gastoFijoUnit)}`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">
                Configurados en Ajustes (internet, herramientas, sueldo)
              </span>
              <button
                type="button"
                onClick={onGoToSettings}
                className="inline-flex items-center gap-0.5 font-bold text-purple-300 shrink-0 ml-2"
              >
                Editar <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </CostSwitchCard>

          {/* 7. FLETE DE CAJA Y DESCUENTO — CELESTE */}
          <CostSwitchCard
            id="switch-extras-compra"
            theme="celeste"
            icon={Tag}
            title="Flete de caja y Descuento"
            onLabel={`Flete ${formatPEN(result.fleteTotalLote)} · Desc. ${formatPEN(result.descuentoUnitario)}`}
            offLabel="Sin flete adicional ni descuento"
            checked={result.incluirExtrasCompra}
            onToggle={() => updateField('incluirExtrasCompra', !result.incluirExtrasCompra)}
            amountLabel={`-${formatPEN(result.fleteCompraUnit + result.descuentoUnitario)}`}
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
          </CostSwitchCard>
        </section>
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
