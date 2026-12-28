import React from 'react';
import { Calculator, SlidersHorizontal, BookmarkCheck, Settings2 } from 'lucide-react';

const TABS = [
  { id: 'evaluar', label: 'Evaluar', icon: Calculator },
  { id: 'simular', label: 'Simular', icon: SlidersHorizontal },
  { id: 'guardados', label: 'Guardados', icon: BookmarkCheck },
  { id: 'ajustes', label: 'Ajustes', icon: Settings2 },
];

export default function BottomNav({ activeTab, onChangeTab, savedCount }) {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#0d1219]/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-[560px] grid-cols-4 pb-safe">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-1 transition-colors active:scale-95 ${
                isActive ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 h-[2.5px] w-10 rounded-b-full bg-emerald-400" />
              )}
              <div className="relative">
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
                {tab.id === 'guardados' && savedCount > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-slate-950 font-num">
                    {savedCount > 99 ? '99+' : savedCount}
                  </span>
                )}
              </div>
              <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
