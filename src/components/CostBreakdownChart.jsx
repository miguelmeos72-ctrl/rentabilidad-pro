import React from 'react';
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
import { formatPEN, formatPct } from '../utils/finance';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0d131b] px-3 py-2 shadow-xl text-xs">
      <p className="font-bold text-slate-100">{item.fullName}</p>
      <div className="mt-1 flex items-center justify-between gap-4 font-num">
        <span className="text-slate-400">Por unidad:</span>
        <span className="font-bold text-slate-50">{formatPEN(item.soles)}</span>
      </div>
      <div className="flex items-center justify-between gap-4 font-num">
        <span className="text-slate-400">De cada S/ 1.00:</span>
        <span className="font-bold" style={{ color: item.color }}>
          S/ {item.porSol.toFixed(2)} ({formatPct(item.pct)})
        </span>
      </div>
    </div>
  );
}

export default function CostBreakdownChart({ result, resolvedTheme = 'dark' }) {
  const isLight = resolvedTheme === 'light';
  const data = result.chartBreakdown.map((item) => ({
    ...item,
    // Mostramos el peso en céntimos por cada sol (o % del ingreso real)
    pctRounded: Number(item.pct.toFixed(1)),
  }));

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121821] p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-100">¿En qué se va cada sol?</h3>
          <p className="text-[11px] text-slate-400">
            Distribución porcentual del ingreso real ({formatPEN(result.ingresoReal)})
          </p>
        </div>
        <span className="rounded-lg bg-white/5 px-2 py-1 text-[11px] font-semibold text-slate-300 font-num">
          100% = S/ 1.00
        </span>
      </div>

      {/* Gráfico de barras compacto con Recharts */}
      <div className="h-[235px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 2, right: 16, left: 0, bottom: 2 }}
            barCategoryGap="20%"
          >
            <XAxis
              type="number"
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: isLight ? '#475569' : '#94A3B8', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              domain={['auto', 'auto']}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={84}
              tick={{ fill: isLight ? '#0F172A' : '#E2E8F0', fontSize: 11, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <ReferenceLine x={0} stroke={isLight ? '#CBD5E1' : '#334155'} strokeWidth={1} />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: isLight ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.04)' }}
            />
            <Bar dataKey="pctRounded" radius={[0, 6, 6, 0]} maxBarSize={20}>
              {data.map((entry) => (
                <Cell key={entry.key} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla compacta por cada S/ 1.00 para lectura directa en celular */}
      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/8 pt-3">
        {data.map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between rounded-lg bg-[#0d131b] px-2.5 py-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate text-[11px] font-medium text-slate-300">{item.name}</span>
            </div>
            <div className="text-right font-num shrink-0 ml-1">
              <div className="text-[12px] font-bold text-slate-100">{formatPEN(item.soles)}</div>
              <div className="text-[10px] text-slate-400">{formatPct(item.pct)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
