import { useEffect, useState } from 'preact/hooks';

/** Ancho a partir del cual hay sitio para la rejilla. Debe coincidir con los `@media (max-width: 700px)`. */
const CONSULTA = '(max-width: 700px)';

const consulta = (): MediaQueryList | null => (typeof globalThis.matchMedia === 'function' ? globalThis.matchMedia(CONSULTA) : null);

/** true en pantallas estrechas (móvil en vertical). */
export function usarEstrecha(): boolean {
  const [estrecha, setEstrecha] = useState(() => consulta()?.matches ?? false);
  useEffect(() => {
    const m = consulta();
    if (!m) return;
    const f = () => setEstrecha(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return estrecha;
}
