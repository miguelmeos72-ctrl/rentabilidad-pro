export const THEME_STORAGE_KEY = 'rentabilidadPro_theme_v1';

export const THEME_OPTIONS = [
  { id: 'system', label: 'Sistema', shortLabel: 'Auto', desc: 'Sigue el tema de tu celular o PC' },
  { id: 'light', label: 'Claro', shortLabel: 'Claro', desc: 'Fondo blanco de alto contraste (ideal con sol)' },
  { id: 'dark', label: 'Oscuro', shortLabel: 'Oscuro', desc: 'Fondo oscuro descansado para la vista' },
];

export function loadThemeMode() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch {
    // ignore
  }
  return 'system';
}

export function saveThemeMode(mode) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // ignore
  }
}

export function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveTheme(mode) {
  return mode === 'system' ? getSystemTheme() : mode;
}

export function applyThemeToDocument(resolved) {
  const root = document.documentElement;
  if (resolved === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
    root.style.colorScheme = 'light';
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolved === 'light' ? '#F8FAFC' : '#0B0F14');
  }
}
