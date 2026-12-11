import { calculateProfitability } from './finance';

function escapeCSV(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes(';')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exporta el catálogo evaluado a CSV con BOM UTF-8 compatible con Excel en Perú.
 */
export function exportProductsToCSV(products, settings) {
  const headers = [
    'Producto',
    'Categoría',
    'Estado Semáforo',
    'PVP (S/)',
    'Descuento (S/)',
    'Ingreso Real (S/)',
    'Costo Landed (S/)',
    'Empaque (S/)',
    'Delivery Asumido (S/)',
    'Comisión Pasarela (S/)',
    'CPA Publicidad (S/)',
    'Modalidad Pago',
    'Tasa Rechazo (%)',
    'Sobrecosto Rechazo (S/)',
    'Reserva Merma (S/)',
    'Régimen SUNAT',
    'Con Factura',
    'Impuesto Unit. (S/)',
    'Gasto Fijo Unit. (S/)',
    'Costo Total Unit. (S/)',
    'Ganancia Líquida (S/)',
    'Margen Líquido (%)',
    'Unidades Lote',
    'Inversión Lote (S/)',
    'ROI Lote (%)',
    'Punto Equilibrio (und)',
  ];

  const rows = products.map((product) => {
    const r = calculateProfitability(product, settings);
    return [
      product.nombre || 'Sin nombre',
      product.categoria || '-',
      r.semaforo.label,
      r.precioVenta.toFixed(2),
      r.descuentoUnitario.toFixed(2),
      r.ingresoReal.toFixed(2),
      r.costoLanded.toFixed(2),
      r.empaqueUnit.toFixed(2),
      r.deliveryAsumidoUnit.toFixed(2),
      r.comisionCobro.toFixed(2),
      r.cpaPublicidadUnit.toFixed(2),
      r.modalidadPago === 'CONTRAENTREGA' ? 'Contraentrega' : 'Prepago (Yape/Plin)',
      r.modalidadPago === 'CONTRAENTREGA' ? r.tasaRechazoPct.toFixed(1) : '0.0',
      r.sobrecostoRechazo.toFixed(2),
      r.reservaMermaGarantia.toFixed(2),
      r.regimenLabel,
      r.conFactura ? 'Sí' : 'No',
      r.impuestoUnit.toFixed(2),
      r.gastoFijoUnit.toFixed(2),
      r.costoTotalUnit.toFixed(2),
      r.gananciaLiquidaUnit.toFixed(2),
      r.margenLiquidoPct.toFixed(2),
      r.cantidadUnidadesLote,
      r.inversionLote.toFixed(2),
      r.roiLotePct.toFixed(1),
      r.puntoEquilibrioUnidades ?? 'Inviable',
    ].map(escapeCSV);
  });

  // BOM UTF-8 para que Excel abra acentos y "S/" correctamente
  const csvContent = '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows.map((row) => row.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `RentabilidadPro_Catalogo_${dateTag}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
