import React from 'react';

/**
 * Input numérico grande optimizado para usar con el pulgar en celular (inputMode="decimal").
 */
export default function NumericInput({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  hint,
  placeholder = '0.00',
  inputMode = 'decimal',
  disabled = false,
  highlight = false,
}) {
  const handleChange = (e) => {
    const raw = e.target.value.replace(',', '.');
    // Permite números decimales positivos y campo vacío mientras se edita
    if (raw === '' || /^\d*\.?\d*$/.test(raw)) {
      onChange(raw);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-[12px] font-semibold tracking-wide text-slate-300 flex items-center justify-between gap-2"
        >
          <span>{label}</span>
          {hint && <span className="text-[11px] font-normal text-slate-400">{hint}</span>}
        </label>
      )}
      <div
        className={`relative flex items-center rounded-xl border transition-colors ${
          disabled
            ? 'bg-[#0c1118]/60 border-white/5 opacity-60'
            : highlight
            ? 'bg-[#0d151d] border-emerald-500/45 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/20'
            : 'bg-[#0d131b] border-white/12 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/20'
        }`}
      >
        {prefix && (
          <span className="pl-3.5 pr-1 text-sm font-bold text-slate-400 select-none shrink-0 font-num">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          disabled={disabled}
          value={value ?? ''}
          onChange={handleChange}
          onFocus={(e) => e.target.select()}
          placeholder={placeholder}
          className={`w-full min-h-[50px] bg-transparent py-2.5 text-[18px] font-semibold text-slate-50 placeholder:text-slate-600 focus:outline-none font-num ${
            prefix ? 'pl-1' : 'pl-3.5'
          } ${suffix ? 'pr-2' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="pr-3.5 pl-1 text-xs font-semibold text-slate-400 select-none shrink-0">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
