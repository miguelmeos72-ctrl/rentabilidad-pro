export const TAX_REGIMES = [
  {
    id: 'NRUS',
    label: 'NRUS',
    shortLabel: 'NRUS',
    description: 'Cuota fija S/ 20 o S/ 50 mensual. Sin IGV ni crédito fiscal.',
    rentaRate: 0,
  },
  {
    id: 'RER',
    label: 'RER',
    shortLabel: 'RER',
    description: 'IGV 18% con crédito fiscal + Renta 1.5% sobre venta neta.',
    rentaRate: 0.015,
  },
  {
    id: 'MYPE',
    label: 'MYPE Tributario',
    shortLabel: 'MYPE',
    description: 'IGV 18% con crédito fiscal + Renta 1.0% sobre venta neta.',
    rentaRate: 0.01,
  },
  {
    id: 'GENERAL',
    label: 'Régimen General',
    shortLabel: 'General',
    description: 'IGV 18% con crédito fiscal + Renta 1.5% sobre venta neta.',
    rentaRate: 0.015,
  },
];

export function toNumber(val, fallback = 0) {
  if (val === '' || val === null || val === undefined) return fallback;
  const parsed = typeof val === 'number' ? val : parseFloat(String(val).replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function getTotalGastosFijos(settings) {
  if (!settings || !Array.isArray(settings.gastosFijosItems)) return 0;
  return settings.gastosFijosItems.reduce((acc, item) => acc + Math.max(0, toNumber(item.monto, 0)), 0);
}

/**
 * Ejecuta los 6 bloques financieros exactos para e-commerce en Perú.
 * Soporta interruptores ON/OFF (orgánico TikTok, cliente paga envío, sin empaque,
 * sin RUC/informal, sin gastos fijos) conservando la precisión formal completa.
 */
export function calculateProfitability(product, settings) {
  // Flags de activación (por compatibilidad, undefined equivale a activo)
  const asumeDelivery = product.asumeDelivery !== false;
  const incluirPublicidad = product.incluirPublicidad !== false;
  const incluirEmpaque = product.incluirEmpaque !== false;
  const incluirMerma = product.incluirMerma !== false;
  const esFormal = product.esFormal !== false && product.regimen !== 'INFORMAL';
  const incluirGastosFijos = product.incluirGastosFijos !== false;
  const incluirExtrasCompra = product.incluirExtrasCompra !== false;

  // 1. INGRESO REAL
  const precioVenta = Math.max(0, toNumber(product.precioVenta, 0));
  const descuentoUnitario = incluirExtrasCompra ? Math.max(0, toNumber(product.descuentoUnitario, 0)) : 0;
  const ingresoReal = Math.max(0, precioVenta - descuentoUnitario);

  // 2. COSTO LANDED (por Caja/Lote o por Unidad)
  const monedaCosto = product.monedaCosto === 'USD' ? 'USD' : 'PEN';
  const tipoCambio = Math.max(0.01, toNumber(product.tipoCambio ?? settings?.tipoCambio, 3.75));
  const modoCompra = product.modoCompra === 'UNIDAD' ? 'UNIDAD' : 'LOTE';
  const cantidadUnidadesLote = Math.max(0, toNumber(product.cantidadUnidadesLote, 0));

  let costoCompraUnit = 0;
  let costoCompraLotePEN = 0;

  if (modoCompra === 'LOTE') {
    const loteInput = Math.max(0, toNumber(product.costoLoteInput, 0));
    costoCompraLotePEN = monedaCosto === 'USD' ? loteInput * tipoCambio : loteInput;
    costoCompraUnit = cantidadUnidadesLote > 0 ? costoCompraLotePEN / cantidadUnidadesLote : 0;
  } else {
    const unitInput = Math.max(0, toNumber(product.costoCompraInput, 0));
    costoCompraUnit = monedaCosto === 'USD' ? unitInput * tipoCambio : unitInput;
    costoCompraLotePEN = costoCompraUnit * (cantidadUnidadesLote > 0 ? cantidadUnidadesLote : 1);
  }

  const fleteTotalLote = incluirExtrasCompra ? Math.max(0, toNumber(product.fleteTotalLote, 0)) : 0;
  const fleteCompraUnit = cantidadUnidadesLote > 0 ? fleteTotalLote / cantidadUnidadesLote : 0;
  const costoLanded = costoCompraUnit + fleteCompraUnit;

  // 3. COSTOS VARIABLES DE VENTA Y DELIVERY
  const empaqueUnit = incluirEmpaque ? Math.max(0, toNumber(product.empaqueUnit, 0)) : 0;
  const deliveryAsumidoUnit = asumeDelivery ? Math.max(0, toNumber(product.deliveryAsumidoUnit, 0)) : 0;
  const porcentajePasarela = Math.max(0, toNumber(product.porcentajePasarela, 0));
  const comisionCobro = ingresoReal * (porcentajePasarela / 100) * 1.18;
  const cpaPublicidadUnit = incluirPublicidad ? Math.max(0, toNumber(product.cpaPublicidadUnit, 0)) : 0;
  const totalVariablesVenta = empaqueUnit + deliveryAsumidoUnit + comisionCobro + cpaPublicidadUnit;

  // 4. COSTOS OCULTOS
  const modalidadPago = product.modalidadPago === 'CONTRAENTREGA' ? 'CONTRAENTREGA' : 'PREPAGO';
  const tasaRechazoPct = Math.min(95, Math.max(0, toNumber(product.tasaRechazoPct, 15)));
  const costoRetornoCourier = Math.max(0, toNumber(product.costoRetornoCourier, 0));
  const sobrecostoRechazo =
    modalidadPago === 'CONTRAENTREGA' && tasaRechazoPct > 0
      ? ((deliveryAsumidoUnit + costoRetornoCourier) * (tasaRechazoPct / 100)) /
        (1 - tasaRechazoPct / 100)
      : 0;

  const porcentajeMerma = incluirMerma ? Math.max(0, toNumber(product.porcentajeMerma, 3)) : 0;
  const reservaMermaGarantia = costoLanded * (porcentajeMerma / 100);
  const totalCostosOcultos = sobrecostoRechazo + reservaMermaGarantia;

  // 5. IMPUESTOS (PERÚ - FORMAL O SIN RUC)
  const regimen = esFormal
    ? product.regimen && product.regimen !== 'INFORMAL'
      ? product.regimen
      : settings?.regimenDefault && settings.regimenDefault !== 'INFORMAL'
      ? settings.regimenDefault
      : 'MYPE'
    : 'INFORMAL';
  const conFactura = esFormal ? Boolean(product.conFactura) : false;
  const metaUnidadesMensuales = Math.max(1, toNumber(settings?.metaUnidadesMensuales, 100));
  const cuotaNrus = toNumber(product.cuotaNrus ?? settings?.cuotaNrus, 20) === 50 ? 50 : 20;

  let ingresoSinIgv = ingresoReal;
  let igvVenta = 0;
  let creditoFiscal = 0;
  let igvPorPagar = 0;
  let rentaMensual = 0;
  let impuestoUnit = 0;
  let tasaRenta = 0;

  if (!esFormal) {
    impuestoUnit = 0;
  } else if (regimen === 'NRUS') {
    impuestoUnit = cuotaNrus / metaUnidadesMensuales;
    rentaMensual = impuestoUnit;
  } else {
    ingresoSinIgv = ingresoReal / 1.18;
    igvVenta = ingresoReal - ingresoSinIgv;
    creditoFiscal = conFactura ? costoLanded - costoLanded / 1.18 : 0;
    igvPorPagar = Math.max(0, igvVenta - creditoFiscal);
    tasaRenta = regimen === 'MYPE' ? 0.01 : 0.015;
    rentaMensual = ingresoSinIgv * tasaRenta;
    impuestoUnit = igvPorPagar + rentaMensual;
  }

  // 6. GASTOS FIJOS PRORRATEADOS
  const totalGastosFijosMensuales = getTotalGastosFijos(settings);
  const gastoFijoUnit =
    incluirGastosFijos && metaUnidadesMensuales > 0
      ? totalGastosFijosMensuales / metaUnidadesMensuales
      : 0;

  // RESULTADOS CONSOLIDADOS
  const costoTotalUnit =
    costoLanded + totalVariablesVenta + totalCostosOcultos + impuestoUnit + gastoFijoUnit;
  const gananciaLiquidaUnit = ingresoReal - costoTotalUnit;
  const margenLiquidoPct = ingresoReal > 0 ? (gananciaLiquidaUnit / ingresoReal) * 100 : 0;

  let semaforo = {
    status: 'rojo',
    label: 'No viable',
    sublabel: 'Margen menor al 10%',
  };
  if (ingresoReal <= 0) {
    semaforo = {
      status: 'rojo',
      label: 'Sin precio',
      sublabel: 'Ingresa a cuánto lo vas a vender',
    };
  } else if (margenLiquidoPct > 18) {
    semaforo = {
      status: 'verde',
      label: 'Rentable',
      sublabel: 'Margen saludable (> 18%)',
    };
  } else if (margenLiquidoPct >= 10) {
    semaforo = {
      status: 'amarillo',
      label: 'Ajustado',
      sublabel: 'Rango sensible (10% - 18%)',
    };
  }

  // Inversión de la caja/lote, ROI y Punto de Equilibrio
  const loteParaCalculo = cantidadUnidadesLote > 0 ? cantidadUnidadesLote : 1;
  const inversionLote = costoLanded * loteParaCalculo;
  const gananciaTotalLote = gananciaLiquidaUnit * loteParaCalculo;
  const roiLotePct = inversionLote > 0 ? (gananciaTotalLote / inversionLote) * 100 : 0;

  const contribucionRecuperacion =
    ingresoReal - (totalVariablesVenta + totalCostosOcultos + impuestoUnit + gastoFijoUnit);
  const puntoEquilibrioExacto =
    inversionLote > 0 && contribucionRecuperacion > 0 ? inversionLote / contribucionRecuperacion : null;
  const puntoEquilibrioUnidades =
    puntoEquilibrioExacto !== null ? Math.ceil(puntoEquilibrioExacto) : null;

  const baseDiv = ingresoReal > 0 ? ingresoReal : 1;
  const chartBreakdown = [
    {
      key: 'landed',
      name: 'Compra/Flete',
      fullName: 'Costo Landed (Compra + Flete)',
      soles: costoLanded,
      porSol: ingresoReal > 0 ? costoLanded / baseDiv : 0,
      pct: ingresoReal > 0 ? (costoLanded / baseDiv) * 100 : 0,
      color: '#38BDF8', // Celeste
    },
    {
      key: 'delivery',
      name: 'Delivery',
      fullName: 'Envío / Delivery Asumido',
      soles: deliveryAsumidoUnit,
      porSol: ingresoReal > 0 ? deliveryAsumidoUnit / baseDiv : 0,
      pct: ingresoReal > 0 ? (deliveryAsumidoUnit / baseDiv) * 100 : 0,
      color: '#FB923C', // Naranja
    },
    {
      key: 'publicidad',
      name: 'Publicidad',
      fullName: 'Publicidad Pagada (Ads / CPA)',
      soles: cpaPublicidadUnit,
      porSol: ingresoReal > 0 ? cpaPublicidadUnit / baseDiv : 0,
      pct: ingresoReal > 0 ? (cpaPublicidadUnit / baseDiv) * 100 : 0,
      color: '#C084FC', // Lila
    },
    {
      key: 'empaque',
      name: 'Empaque',
      fullName: 'Empaque Adicional',
      soles: empaqueUnit,
      porSol: ingresoReal > 0 ? empaqueUnit / baseDiv : 0,
      pct: ingresoReal > 0 ? (empaqueUnit / baseDiv) * 100 : 0,
      color: '#2DD4BF', // Verde menta
    },
    {
      key: 'impuestos',
      name: esFormal ? 'SUNAT' : 'Sin RUC',
      fullName: esFormal ? `Impuestos (${regimen})` : 'Sin RUC (Informal)',
      soles: impuestoUnit,
      porSol: ingresoReal > 0 ? impuestoUnit / baseDiv : 0,
      pct: ingresoReal > 0 ? (impuestoUnit / baseDiv) * 100 : 0,
      color: '#FACC15', // Amarillo
    },
    {
      key: 'ocultos',
      name: 'Cobro/Riesgo',
      fullName: 'Contraentrega, Pasarela y Merma',
      soles: totalCostosOcultos + comisionCobro,
      porSol: ingresoReal > 0 ? (totalCostosOcultos + comisionCobro) / baseDiv : 0,
      pct: ingresoReal > 0 ? ((totalCostosOcultos + comisionCobro) / baseDiv) * 100 : 0,
      color: '#FB7185', // Rosa
    },
    {
      key: 'fijos',
      name: 'Fijos',
      fullName: 'Gastos Fijos Prorrateados',
      soles: gastoFijoUnit,
      porSol: ingresoReal > 0 ? gastoFijoUnit / baseDiv : 0,
      pct: ingresoReal > 0 ? (gastoFijoUnit / baseDiv) * 100 : 0,
      color: '#94A3B8', // Slate
    },
    {
      key: 'ganancia',
      name: 'Ganancia',
      fullName: 'Ganancia Líquida',
      soles: gananciaLiquidaUnit,
      porSol: ingresoReal > 0 ? gananciaLiquidaUnit / baseDiv : 0,
      pct: ingresoReal > 0 ? (gananciaLiquidaUnit / baseDiv) * 100 : 0,
      color: gananciaLiquidaUnit >= 0 ? '#22C55E' : '#EF4444', // Verde / Rojo
    },
  ];

  return {
    asumeDelivery,
    incluirPublicidad,
    incluirEmpaque,
    incluirMerma,
    esFormal,
    incluirGastosFijos,
    incluirExtrasCompra,
    precioVenta,
    descuentoUnitario,
    ingresoReal,
    modoCompra,
    monedaCosto,
    tipoCambio,
    costoCompraUnit,
    costoCompraLotePEN,
    fleteTotalLote,
    cantidadUnidadesLote,
    fleteCompraUnit,
    costoLanded,
    empaqueUnit,
    deliveryAsumidoUnit,
    porcentajePasarela,
    comisionCobro,
    cpaPublicidadUnit,
    totalVariablesVenta,
    modalidadPago,
    tasaRechazoPct,
    costoRetornoCourier,
    sobrecostoRechazo,
    porcentajeMerma,
    reservaMermaGarantia,
    totalCostosOcultos,
    regimen,
    regimenLabel: esFormal ? regimen : 'Sin RUC',
    conFactura,
    cuotaNrus,
    ingresoSinIgv,
    igvVenta,
    creditoFiscal,
    igvPorPagar,
    tasaRenta,
    rentaMensual,
    impuestoUnit,
    totalGastosFijosMensuales,
    metaUnidadesMensuales,
    gastoFijoUnit,
    costoTotalUnit,
    gananciaLiquidaUnit,
    margenLiquidoPct,
    semaforo,
    inversionLote,
    gananciaTotalLote,
    roiLotePct,
    contribucionRecuperacion,
    puntoEquilibrioExacto,
    puntoEquilibrioUnidades,
    chartBreakdown,
  };
}

/**
 * Calcula el PVP exacto para alcanzar el margen líquido deseado (% sobre ingreso real).
 */
export function calculateSuggestedPrice(product, settings, desiredMarginPct) {
  const m = toNumber(desiredMarginPct, 25) / 100;
  if (m <= 0 || m >= 0.99) {
    return {
      ok: false,
      error: 'Ingresa un margen deseado entre 1% y 95%.',
      maxAchievableMarginPct: 0,
    };
  }

  const base = calculateProfitability({ ...product, precioVenta: 0 }, settings);
  const rPasarela = (base.porcentajePasarela / 100) * 1.18;
  const fixedUnitCosts =
    base.costoLanded +
    base.empaqueUnit +
    base.deliveryAsumidoUnit +
    base.cpaPublicidadUnit +
    base.sobrecostoRechazo +
    base.reservaMermaGarantia +
    base.gastoFijoUnit;

  let ingresoObjetivo = null;
  let maxMargin = 1 - rPasarela;

  if (!base.esFormal || base.regimen === 'NRUS') {
    const cConst = fixedUnitCosts + base.impuestoUnit;
    const denom = 1 - rPasarela - m;
    if (denom <= 0) {
      return {
        ok: false,
        error: `Con tu comisión de pasarela actual, el margen máximo posible es ${(maxMargin * 100 - 0.1).toFixed(1)}%.`,
        maxAchievableMarginPct: Math.max(0, maxMargin * 100 - 0.1),
      };
    }
    ingresoObjetivo = cConst / denom;
  } else {
    const tasaRenta = base.regimen === 'MYPE' ? 0.01 : 0.015;
    const creditoFiscal = base.conFactura ? base.costoLanded - base.costoLanded / 1.18 : 0;

    const taxRateCase1 = (0.18 + tasaRenta) / 1.18;
    maxMargin = 1 - rPasarela - taxRateCase1;
    const denom1 = 1 - rPasarela - taxRateCase1 - m;

    if (denom1 > 0) {
      const candidate1 = (fixedUnitCosts - creditoFiscal) / denom1;
      const igv1 = candidate1 - candidate1 / 1.18;
      if (candidate1 > 0 && igv1 >= creditoFiscal - 1e-6) {
        ingresoObjetivo = candidate1;
      }
    }

    if (ingresoObjetivo === null) {
      const taxRateCase2 = tasaRenta / 1.18;
      const denom2 = 1 - rPasarela - taxRateCase2 - m;
      if (denom2 > 0) {
        const candidate2 = fixedUnitCosts / denom2;
        const igv2 = candidate2 - candidate2 / 1.18;
        if (candidate2 > 0 && igv2 <= creditoFiscal + 1e-6) {
          ingresoObjetivo = candidate2;
        }
      }
    }

    if (ingresoObjetivo === null || !Number.isFinite(ingresoObjetivo)) {
      return {
        ok: false,
        error: `En régimen ${base.regimen} (IGV + Renta + pasarela), el margen máximo matemático es ${(Math.max(0, maxMargin * 100) - 0.1).toFixed(1)}%.`,
        maxAchievableMarginPct: Math.max(0, maxMargin * 100 - 0.1),
      };
    }
  }

  const precioSugeridoExacto = ingresoObjetivo + base.descuentoUnitario;
  const precioSugerido = Math.ceil(precioSugeridoExacto * 100) / 100;
  const preview = calculateProfitability({ ...product, precioVenta: precioSugerido }, settings);

  return {
    ok: true,
    precioSugerido,
    precioSugeridoRedondeado: Math.ceil(precioSugerido),
    preview,
  };
}

export function formatPEN(value, decimals = 2) {
  const num = Number.isFinite(value) ? value : 0;
  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num).toLocaleString('es-PE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${sign}S/ ${abs}`;
}

export function formatPct(value, decimals = 1) {
  const num = Number.isFinite(value) ? value : 0;
  return `${num.toFixed(decimals)}%`;
}
