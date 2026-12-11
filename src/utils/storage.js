export const STORAGE_KEYS = {
  SETTINGS: 'rentabilidadPro_settings_v3',
  PRODUCTS: 'rentabilidadPro_products_v3',
  DRAFT: 'rentabilidadPro_draft_v3',
};

export const DEFAULT_SETTINGS = {
  esFormalDefault: false, // Permite arrancar simple (Sin RUC) o cambiar a Formal en 1 toque
  regimenDefault: 'MYPE',
  cuotaNrus: 20,
  conFacturaDefault: true,
  tipoCambio: 3.75,
  metaUnidadesMensuales: 150,
  gastosFijosItems: [
    { id: 'internet', nombre: 'Internet y línea celular', monto: 120 },
    { id: 'herramientas', nombre: 'Herramientas (Shopify / Canva / Apps)', monto: 110 },
    { id: 'sueldo', nombre: 'Sueldo / Asignación operativa', monto: 800 },
    { id: 'otros', nombre: 'Otros gastos fijos', monto: 70 },
  ],
};

export function createEmptyProduct(settings = DEFAULT_SETTINGS) {
  const isFormal = Boolean(settings.esFormalDefault);
  return {
    id: null,
    nombre: '',
    categoria: '',
    updatedAt: new Date().toISOString(),
    // Bloque 1
    precioVenta: '69',
    descuentoUnitario: '0',
    // Bloque 2 (Por Caja/Lote)
    modoCompra: 'LOTE',
    monedaCosto: 'PEN',
    costoLoteInput: '1224',
    costoCompraInput: '34',
    tipoCambio: String(settings.tipoCambio ?? 3.75),
    fleteTotalLote: '0',
    cantidadUnidadesLote: '36',
    incluirExtrasCompra: false,
    // Bloque 3: Interruptores claros ON/OFF
    incluirEmpaque: true,
    empaqueUnit: '2.00',
    asumeDelivery: isFormal, // Si inicia: cliente paga envío (false). Formal: asumo envío (true)
    deliveryAsumidoUnit: '10',
    porcentajePasarela: '0',
    incluirPublicidad: isFormal, // Si inicia: TikTok orgánico (false). Formal: Ads pagados (true)
    cpaPublicidadUnit: '12',
    // Bloque 4: Cobro y Ocultos
    modalidadPago: isFormal ? 'CONTRAENTREGA' : 'PREPAGO',
    tasaRechazoPct: '15',
    costoRetornoCourier: '8',
    incluirMerma: isFormal,
    porcentajeMerma: '3',
    // Bloque 5: Impuestos (Sin RUC vs Formal SUNAT)
    esFormal: isFormal,
    regimen: settings.regimenDefault || 'MYPE',
    cuotaNrus: settings.cuotaNrus ?? 20,
    conFactura: settings.conFacturaDefault ?? true,
    // Bloque 6: Gastos Fijos
    incluirGastosFijos: isFormal,
  };
}

export const INITIAL_SAMPLE_PRODUCTS = [
  {
    id: 'sample-caja-36-inicio',
    nombre: 'Producto Caja x36 (Recién inicio)',
    categoria: 'General',
    updatedAt: new Date().toISOString(),
    precioVenta: '59',
    descuentoUnitario: '0',
    modoCompra: 'LOTE',
    monedaCosto: 'PEN',
    costoLoteInput: '1224',
    costoCompraInput: '34',
    tipoCambio: '3.75',
    fleteTotalLote: '0',
    cantidadUnidadesLote: '36',
    incluirExtrasCompra: false,
    incluirEmpaque: true,
    empaqueUnit: '2.00',
    asumeDelivery: false,
    deliveryAsumidoUnit: '10',
    porcentajePasarela: '0',
    incluirPublicidad: false,
    cpaPublicidadUnit: '12',
    modalidadPago: 'PREPAGO',
    tasaRechazoPct: '15',
    costoRetornoCourier: '8',
    incluirMerma: false,
    porcentajeMerma: '3',
    esFormal: false,
    regimen: 'MYPE',
    cuotaNrus: 20,
    conFactura: true,
    incluirGastosFijos: false,
  },
  {
    id: 'sample-tws-formal',
    nombre: 'Audífonos TWS Pro (Formal + Ads)',
    categoria: 'Tecnología',
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    precioVenta: '99',
    descuentoUnitario: '0',
    modoCompra: 'UNIDAD',
    monedaCosto: 'USD',
    costoLoteInput: '310',
    costoCompraInput: '6.20',
    tipoCambio: '3.75',
    fleteTotalLote: '140',
    cantidadUnidadesLote: '50',
    incluirExtrasCompra: true,
    incluirEmpaque: true,
    empaqueUnit: '2.50',
    asumeDelivery: true,
    deliveryAsumidoUnit: '10',
    porcentajePasarela: '0',
    incluirPublicidad: true,
    cpaPublicidadUnit: '14',
    modalidadPago: 'CONTRAENTREGA',
    tasaRechazoPct: '15',
    costoRetornoCourier: '8',
    incluirMerma: true,
    porcentajeMerma: '3',
    esFormal: true,
    regimen: 'MYPE',
    cuotaNrus: 20,
    conFactura: true,
    incluirGastosFijos: true,
  },
  {
    id: 'sample-lampara',
    nombre: 'Lámpara LED Touch (TikTok Orgánico)',
    categoria: 'Hogar',
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    precioVenta: '55',
    descuentoUnitario: '0',
    modoCompra: 'LOTE',
    monedaCosto: 'PEN',
    costoLoteInput: '840',
    costoCompraInput: '21',
    tipoCambio: '3.75',
    fleteTotalLote: '90',
    cantidadUnidadesLote: '40',
    incluirExtrasCompra: true,
    incluirEmpaque: true,
    empaqueUnit: '2.50',
    asumeDelivery: false,
    deliveryAsumidoUnit: '10',
    porcentajePasarela: '0',
    incluirPublicidad: false,
    cpaPublicidadUnit: '10',
    modalidadPago: 'PREPAGO',
    tasaRechazoPct: '15',
    costoRetornoCourier: '8',
    incluirMerma: true,
    porcentajeMerma: '3',
    esFormal: true,
    regimen: 'NRUS',
    cuotaNrus: 20,
    conFactura: false,
    incluirGastosFijos: false,
  },
];

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      gastosFijosItems:
        Array.isArray(parsed.gastosFijosItems) && parsed.gastosFijosItems.length > 0
          ? parsed.gastosFijosItems
          : DEFAULT_SETTINGS.gastosFijosItems,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!raw) return INITIAL_SAMPLE_PRODUCTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_SAMPLE_PRODUCTS;
  } catch {
    return INITIAL_SAMPLE_PRODUCTS;
  }
}

export function saveProducts(products) {
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  } catch {
    // ignore storage quota errors
  }
}

export function loadDraft(settings) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DRAFT);
    if (!raw) {
      return {
        ...INITIAL_SAMPLE_PRODUCTS[0],
        id: null,
      };
    }
    return { ...createEmptyProduct(settings), ...JSON.parse(raw) };
  } catch {
    return createEmptyProduct(settings);
  }
}

export function saveDraft(draft) {
  try {
    localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
  } catch {
    // ignore storage quota errors
  }
}
