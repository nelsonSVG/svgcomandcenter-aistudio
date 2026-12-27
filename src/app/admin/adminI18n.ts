// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC
import { createContext, useContext } from 'react';
export const Language = createContext<'es' | 'en'>('es');
export function useAdminI18n() {
  const lang = useContext(Language);
  return { lang, t: (es: string, en: string) => (lang === 'es' ? es : en) };
}
