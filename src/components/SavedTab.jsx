import React, { useState, useMemo } from 'react';
import {
  BookmarkCheck,
  Download,
  ArrowUpDown,
  Trash2,
  Copy,
  SlidersHorizontal,
  ExternalLink,
  Plus,
} from 'lucide-react';
import { calculateProfitability, formatPEN, formatPct } from '../utils/finance';
import { exportProductsToCSV } from '../utils/csvExport';

const SORT_OPTIONS = [
  { id: 'margin_desc', label: 'Mayor margen %' },
  { id: 'profit_desc', label: 'Mayor ganancia S/' },
  { id: 'roi_desc', label: 'Mayor ROI %' },
  { id: 'recent', label: 'Más recientes' },
];

function badgeStyle(status) {
  if (status === 'verde') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
  if (status === 'amarillo') return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
  return 'bg-red-500/15 text-red-300 border-red-500/35';
}

function metricColor(status) {
  if (status === 'verde') return 'text-emerald-400';
  if (status === 'amarillo') return 'text-amber-400';
  return 'text-red-400';
}

export default function SavedTab({
  products,
  settings,
  onOpenProduct,
  onSimulateProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onNewProduct,
}) {
  const [sortBy, setSortBy] = useState('margin_desc');
  const [filterStatus, setFilterStatus] = useState('all');

  const evaluatedList = useMemo(() => {
    const enriched = products.map((product) => ({
      product,
      result: calculateProfitability(product, settings),
    }));

    const filtered =
      filterStatus === 'all'
        ? enriched
        : enriched.filter((item) => item.result.semaforo.status === filterStatus);

    return filtered.sort((a, b) => {
      if (sortBy === 'margin_desc') {
        return b.result.margenLiquidoPct - a.result.margenLiquidoPct;
      }
      if (sortBy === 'profit_desc') {
        return b.result.gananciaLiquidaUnit - a.result.gananciaLiquidaUnit;
      }
      if (sortBy === 'roi_desc') {
        return b.result.roiLotePct - a.result.roiLotePct;
      }
      return new Date(b.product.updatedAt || 0) - new Date(a.product.updatedAt || 0);
    });
  }, [products, settings, sortBy, filterStatus]);

  const counts = useMemo(() => {
    const stats = { verde: 0, amarillo: 0, rojo: 0 };
    products.forEach((p) => {
      const s = calculateProfitability(p, settings).semaforo.status;
      stats[s] += 1;
    });
    return stats;
  }, [products, settings]);

  return (
    <div className="pb-6">
      <header className="sticky top-0 lg:static z-30 border-b border-white/10 bg-[#0b0f14]/95 backdrop-blur-md px-4 lg:px-8 py-3.5 lg:py-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BookmarkCheck className="h-5 w-5 text-emerald-400" />
            <div>
              <h1 className="text-base lg:text-xl font-extrabold text-slate-100 leading-tight">
                Catálogo Guardado
              </h1>
              <p className="text-[11px] lg:text-xs text-slate-400">
                Compara márgenes reales y decide qué lote comprar
              </p>
            </div>
          </div>

          <button
            id="export-csv-btn"
            type="button"
            disabled={products.length === 0}
            onClick={() => exportProductsToCSV(products, settings)}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 active:scale-95"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={2.5} />
            CSV / Excel
          </button>
        </div>

        {/* Filtros por semáforo y ordenamiento */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `Todos (${products.length})` },
              { id: 'verde', label: `Rentables (${counts.verde})` },
              { id: 'amarillo', label: `Ajustados (${counts.amarillo})` },
              { id: 'rojo', label: `No viables (${counts.rojo})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterStatus(f.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                  filterStatus === f.id
                    ? 'bg-slate-100 text-slate-950'
                    : 'bg-[#121821] text-slate-400 border border-white/8 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              id="saved-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#121821] px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-4 lg:pt-6">
        {evaluatedList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#121821]/60 p-8 text-center max-w-md mx-auto">
            <p className="text-sm font-bold text-slate-200">
              {products.length === 0
                ? 'Aún no has guardado productos'
                : 'No hay productos en este filtro'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Evalúa un producto y presiona Guardar para comparar su rentabilidad líquida aquí.
            </p>
            <button
              type="button"
              onClick={onNewProduct}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950"
            >
              <Plus className="h-4 w-4" />
              Evaluar producto
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {evaluatedList.map(({ product, result }, index) => (
            <article
              key={product.id}
              className="rounded-2xl border border-white/10 bg-[#121821] p-3.5"
            >
              {/* Encabezado compacto */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 font-num">
                      #{index + 1}
                    </span>
                    <h2 className="truncate text-sm font-bold text-slate-100">
                      {product.nombre || 'Producto sin nombre'}
                    </h2>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-400">
                    {product.categoria && (
                      <span className="rounded bg-white/5 px-1.5 py-0.5 text-slate-300">
                        {product.categoria}
                      </span>
                    )}
                    <span className="rounded bg-white/5 px-1.5 py-0.5">{result.regimenLabel}</span>
                    <span className="rounded bg-white/5 px-1.5 py-0.5">
                      {result.incluirPublicidad ? 'Ads' : 'Orgánico'}
                    </span>
                    <span className="rounded bg-white/5 px-1.5 py-0.5">
                      {result.modalidadPago === 'CONTRAENTREGA'
                        ? `Contraentrega (${result.tasaRechazoPct}%)`
                        : 'Prepago'}
                    </span>
                    <span className="rounded bg-white/5 px-1.5 py-0.5">
                      Lote {result.cantidadUnidadesLote} und
                    </span>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-lg border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeStyle(
                    result.semaforo.status
                  )}`}
                >
                  {result.semaforo.label}
                </span>
              </div>

              {/* 4 métricas financieras en fila */}
              <div className="mt-3 grid grid-cols-4 gap-1.5 rounded-xl bg-[#0d131b] p-2.5 text-center font-num">
                <div>
                  <div className="text-[10px] text-slate-400">PVP</div>
                  <div className="text-xs font-bold text-slate-100">
                    {formatPEN(result.precioVenta, 0)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Ganancia</div>
                  <div className={`text-xs font-bold ${metricColor(result.semaforo.status)}`}>
                    {formatPEN(result.gananciaLiquidaUnit)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Margen</div>
                  <div className={`text-xs font-extrabold ${metricColor(result.semaforo.status)}`}>
                    {formatPct(result.margenLiquidoPct)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">ROI / PE</div>
                  <div className="text-xs font-bold text-sky-300">
                    {formatPct(result.roiLotePct, 0)}
                    <span className="text-[10px] text-slate-400">
                      /{result.puntoEquilibrioUnidades ?? '∞'}u
                    </span>
                  </div>
                </div>
              </div>

              {/* Acciones */}
              <div className="mt-3 flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="flex items-center gap-1 rounded-xl bg-white/8 px-3 py-2 text-xs font-bold text-slate-100 hover:bg-white/14 active:scale-95"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                    Abrir
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateProduct(product)}
                    className="flex items-center gap-1 rounded-xl bg-white/8 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/14 active:scale-95"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
                    Simular
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Duplicar producto"
                    onClick={() => onDuplicateProduct(product)}
                    className="rounded-xl p-2 text-slate-400 hover:bg-white/8 hover:text-slate-100"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Eliminar producto"
                    onClick={() => onDeleteProduct(product.id)}
                    className="rounded-xl p-2 text-slate-400 hover:bg-red-500/15 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
