import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import BottomNav from './components/BottomNav';
import DesktopSidebar from './components/DesktopSidebar';
import EvaluateTab from './components/EvaluateTab';
import SimulateTab from './components/SimulateTab';
import SavedTab from './components/SavedTab';
import SettingsTab from './components/SettingsTab';
import { calculateProfitability } from './utils/finance';
import { exportProductsToCSV } from './utils/csvExport';
import {
  loadThemeMode,
  saveThemeMode,
  resolveTheme,
  applyThemeToDocument,
} from './utils/theme';
import {
  loadSettings,
  saveSettings,
  loadProducts,
  saveProducts,
  loadDraft,
  saveDraft,
  createEmptyProduct,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('evaluar');
  const [settings, setSettings] = useState(() => loadSettings());
  const [products, setProducts] = useState(() => loadProducts());
  const [draft, setDraft] = useState(() => loadDraft(loadSettings()));
  const [themeMode, setThemeMode] = useState(() => loadThemeMode());
  const [systemTick, setSystemTick] = useState(0);
  const [toast, setToast] = useState(null);

  const resolvedTheme = useMemo(() => {
    void systemTick;
    return resolveTheme(themeMode);
  }, [themeMode, systemTick]);

  useEffect(() => {
    saveThemeMode(themeMode);
    applyThemeToDocument(resolvedTheme);
  }, [themeMode, resolvedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => setSystemTick((n) => n + 1);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__rpToastTimer);
    window.__rpToastTimer = window.setTimeout(() => setToast(null), 2600);
  };

  const result = useMemo(() => calculateProfitability(draft, settings), [draft, settings]);

  const handleSaveProduct = () => {
    const cleanName = (draft.nombre || '').trim() || `Producto #${products.length + 1}`;
    const now = new Date().toISOString();

    if (draft.id && products.some((p) => p.id === draft.id)) {
      const updated = products.map((p) =>
        p.id === draft.id ? { ...draft, nombre: cleanName, updatedAt: now } : p
      );
      setProducts(updated);
      setDraft({ ...draft, nombre: cleanName, updatedAt: now });
      showToast(`"${cleanName}" actualizado en Guardados`);
    } else {
      const newId = `prod-${Date.now()}`;
      const newItem = { ...draft, id: newId, nombre: cleanName, updatedAt: now };
      setProducts([newItem, ...products]);
      setDraft(newItem);
      showToast(`"${cleanName}" guardado en tu catálogo`);
    }
  };

  const handleResetNewProduct = () => {
    setDraft(createEmptyProduct(settings));
    setActiveTab('evaluar');
    showToast('Formulario listo para nuevo producto');
  };

  const handleOpenProduct = (product) => {
    setDraft({ ...product });
    setActiveTab('evaluar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSimulateProduct = (product) => {
    setDraft({ ...product });
    setActiveTab('simular');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateProduct = (product) => {
    const copy = {
      ...product,
      id: `prod-${Date.now()}`,
      nombre: `${product.nombre || 'Producto'} (Copia)`,
      updatedAt: new Date().toISOString(),
    };
    setProducts([copy, ...products]);
    showToast('Producto duplicado');
  };

  const handleDeleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (draft.id === id) {
      setDraft((prev) => ({ ...prev, id: null }));
    }
    showToast('Producto eliminado');
  };

  const handleApplySimulation = (simulatedProduct) => {
    setDraft({ ...simulatedProduct });
    setActiveTab('evaluar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Escenario aplicado al Evaluador');
  };

  const handleSyncDefaultsToDraft = () => {
    setDraft((prev) => ({
      ...prev,
      esFormal: Boolean(settings.esFormalDefault),
      regimen: settings.regimenDefault,
      cuotaNrus: settings.cuotaNrus,
      conFactura: settings.conFacturaDefault,
      tipoCambio: String(settings.tipoCambio),
    }));
    showToast('Configuración aplicada al Evaluador');
  };

  const handleChangeTab = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleChangeThemeMode = (nextMode) => {
    setThemeMode(nextMode);
    const lbl = nextMode === 'system' ? 'Sistema (Automático)' : nextMode === 'light' ? 'Tema Claro' : 'Tema Oscuro';
    showToast(`Apariencia: ${lbl}`);
  };

  return (
    <div className="min-h-dvh bg-[#070a0e] text-slate-100 lg:flex">
      {/* Barra lateral automática en PC (>= 1024px) */}
      <DesktopSidebar
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
        savedCount={products.length}
        result={result}
        themeMode={themeMode}
        onChangeThemeMode={handleChangeThemeMode}
        onNewProduct={handleResetNewProduct}
        onExportCSV={() => {
          exportProductsToCSV(products, settings);
          showToast('Catálogo CSV exportado');
        }}
      />

      {/* Contenedor adaptativo: móvil/tablet centrado, PC pantalla completa */}
      <div className="flex-1 min-w-0 bg-[#0b0f14]">
        <div className="mx-auto min-h-dvh max-w-[560px] lg:max-w-[1360px] pb-24 lg:pb-10 sm:border-x sm:border-white/8 lg:border-none">
          {activeTab === 'evaluar' && (
            <EvaluateTab
              product={draft}
              result={result}
              settings={settings}
              themeMode={themeMode}
              resolvedTheme={resolvedTheme}
              onChangeThemeMode={handleChangeThemeMode}
              onChangeProduct={setDraft}
              onSaveProduct={handleSaveProduct}
              onResetNewProduct={handleResetNewProduct}
              onGoToSettings={() => handleChangeTab('ajustes')}
              onGoToSimulate={() => handleChangeTab('simular')}
            />
          )}

          {activeTab === 'simular' && (
            <SimulateTab
              currentProduct={draft}
              savedProducts={products}
              settings={settings}
              resolvedTheme={resolvedTheme}
              onApplyToEvaluator={handleApplySimulation}
            />
          )}

          {activeTab === 'guardados' && (
            <SavedTab
              products={products}
              settings={settings}
              onOpenProduct={handleOpenProduct}
              onSimulateProduct={handleSimulateProduct}
              onDuplicateProduct={handleDuplicateProduct}
              onDeleteProduct={handleDeleteProduct}
              onNewProduct={handleResetNewProduct}
            />
          )}

          {activeTab === 'ajustes' && (
            <SettingsTab
              settings={settings}
              themeMode={themeMode}
              resolvedTheme={resolvedTheme}
              onChangeThemeMode={handleChangeThemeMode}
              onChangeSettings={setSettings}
              onSyncDefaultsToDraft={handleSyncDefaultsToDraft}
            />
          )}
        </div>
      </div>

      {/* Toast flotante */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 lg:left-auto lg:right-6 z-50 flex -translate-x-1/2 lg:translate-x-0 items-center gap-2 rounded-full border border-emerald-500/40 bg-[#121a24] px-4 py-2.5 text-xs font-bold text-emerald-200 shadow-2xl whitespace-nowrap"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Barra inferior automática en móvil/tablet (< 1024px) */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
        savedCount={products.length}
      />
    </div>
  );
}
