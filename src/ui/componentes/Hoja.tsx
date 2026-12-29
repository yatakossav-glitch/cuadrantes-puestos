import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { IconoVolver } from '../iconos';

/**
 * Ficha de detalle. En pantallas anchas va al lado de la lista, como siempre; en las estrechas, mientras `abierta`
 * tenga valor, ocupa toda la pantalla con un botón para volver (lo decide el CSS: `.hoja` en estilos.css).
 */
export function Hoja({ abierta, alVolver, clase = '', children }: {
  /** Identifica lo que se está viendo; null si no hay nada elegido. */
  abierta: string | null;
  alVolver: () => void;
  clase?: string;
  children: ComponentChildren;
}) {
  const caja = useRef<HTMLDivElement>(null);
  const volver = useRef<HTMLButtonElement>(null);
  const previo = useRef<Element | null>(null);
  useEffect(() => {
    // El botón solo es visible en pantallas estrechas: en las anchas el foco no se mueve.
    const visible = volver.current !== null && volver.current.offsetParent !== null;
    if (abierta === null) {
      if (previo.current instanceof HTMLElement && previo.current.isConnected) previo.current.focus();
      previo.current = null;
    } else if (visible || (volver.current?.getClientRects().length ?? 0) > 0) {
      if (!previo.current) previo.current = document.activeElement;
      if (caja.current) caja.current.scrollTop = 0;
      if (!caja.current?.contains(document.activeElement)) volver.current?.focus();
    }
  }, [abierta]);
  return (
    <div class={`${clase} ${abierta === null ? '' : 'hoja'}`.trim()} ref={caja}>
      {abierta !== null && (
        <div class="hoja-volver">
          <button type="button" class="boton" ref={volver} onClick={alVolver}>
            <IconoVolver /> Volver a la lista
          </button>
        </div>
      )}
      {children}
    </div>
  );
}
