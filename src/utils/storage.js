export const STORAGE_KEYS = {
  SETTINGS: 'rentabilidadPro_settings_v2',
  PRODUCTS: 'rentabilidadPro_products_v2',
  DRAFT: 'rentabilidadPro_draft_v2',
};

export const DEFAULT_SETTINGS = {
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
  return {
    id: null,
    nombre: '',
    categoria: '',
    updatedAt: new Date().toISOString(),
    // Bloque 1
    precioVenta: '109',
    descuentoUnitario: '0',
    // Bloque 2 (Por Caja/Lote por defecto para uso rápido)
    modoCompra: 'LOTE', // 'LOTE' | 'UNIDAD'
    monedaCosto: 'PEN',
    costoLoteInput: '1224',
    costoCompraInput: '34',
    tipoCambio: String(settings.tipoCambio ?? 3.75),
    fleteTotalLote: '0',
    cantidadUnidadesLote: '36',
    // Bloque 3
    empaqueUnit: '2.50',
    deliveryAsumidoUnit: '10',
    porcentajePasarela: '0',
    cpaPublicidadUnit: '12',
    // Bloque 4
    modalidadPago: 'CONTRAENTREGA',
    tasaRechazoPct: '15',
    costoRetornoCourier: '8',
    porcentajeMerma: '3',
    // Bloque 5
    regimen: settings.regimenDefault || 'MYPE',
    cuotaNrus: settings.cuotaNrus ?? 20,
    conFactura: settings.conFacturaDefault ?? true,
  };
}

export const INITIAL_SAMPLE_PRODUCTS = [
  {
    id: 'sample-caja-36',
    nombre: 'Producto Caja x36 (Ejemplo)',
    categoria: 'General',
    updatedAt: new Date().toISOString(),
    precioVenta: '109',
    descuentoUnitario: '0',
    modoCompra: 'LOTE',
    monedaCosto: 'PEN',
    costoLoteInput: '1224',
    costoCompraInput: '34',
    tipoCambio: '3.75',
    fleteTotalLote: '0',
    cantidadUnidadesLote: '36',
    empaqueUnit: '2.50',
    deliveryAsumidoUnit: '10',
    porcentajePasarela: '0',
    cpaPublicidadUnit: '12',
    modalidadPago: 'CONTRAENTREGA',
    tasaRechazoPct: '15',
    costoRetornoCourier: '8',
    porcentajeMerma: '3',
    regimen: 'MYPE',
    cuotaNrus: 20,
    conFactura: true,
  },
  {
    id: 'sample-tws-pro',
    nombre: 'Audífonos Bluetooth TWS Pro',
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
    empaqueUnit: '2.50',
    deliveryAsumidoUnit: '10',
    porcentajePasarela: '0',
    cpaPublicidadUnit: '14',
    modalidadPago: 'CONTRAENTREGA',
    tasaRechazoPct: '15',
    costoRetornoCourier: '8',
    porcentajeMerma: '3',
    regimen: 'MYPE',
    cuotaNrus: 20,
    conFactura: true,
  },
  {
    id: 'sample-lampara',
    nombre: 'Lámpara LED Recargable Touch',
    categoria: 'Hogar',
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    precioVenta: '79',
    descuentoUnitario: '5',
    modoCompra: 'LOTE',
    monedaCosto: 'PEN',
    costoLoteInput: '840',
    costoCompraInput: '21',
    tipoCambio: '3.75',
    fleteTotalLote: '90',
    cantidadUnidadesLote: '40',
    empaqueUnit: '3.00',
    deliveryAsumidoUnit: '0',
    porcentajePasarela: '0',
    cpaPublicidadUnit: '11',
    modalidadPago: 'PREPAGO',
    tasaRechazoPct: '15',
    costoRetornoCourier: '8',
    porcentajeMerma: '3',
    regimen: 'MYPE',
    cuotaNrus: 20,
    conFactura: true,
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
