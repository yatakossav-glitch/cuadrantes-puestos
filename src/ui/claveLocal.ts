/**
 * Clave privada en el dispositivo y su traducción en pantalla.
 * Vive en memoria y, solo si se pide, en una entrada propia de localStorage: nunca en los datos de la app ni en las copias.
 * La traducción es una capa de pintado: cambia los códigos por nombres al crear cada elemento, sin tocar el estado.
 */
import { Fragment, options, type VNode } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { claveDesdeJSON, crearTraductor, type ClavePrivada } from '../clave/clave';

export const ENTRADA_CLAVE = 'cuadrantes-puestos.clave-privada';

export interface EstadoClave {
  clave: ClavePrivada | null;
  /** Guardada en este dispositivo (si no, se olvida al cerrar la pestaña). */
  recordada: boolean;
  /** Mostrar nombres en pantalla (si no, códigos). */
  mostrar: boolean;
}

const SIN_CLAVE: EstadoClave = { clave: null, recordada: false, mostrar: true };
const igual = (t: string): string => t;
let actual: EstadoClave = SIN_CLAVE;
let corto: (t: string) => string = igual;
let completo: (t: string) => string = igual;
const oyentes = new Set<() => void>();

function poner(nuevo: EstadoClave): void {
  if (nuevo.clave !== actual.clave) {
    corto = nuevo.clave ? crearTraductor(nuevo.clave, 'corto') : igual;
    completo = nuevo.clave ? crearTraductor(nuevo.clave, 'completo') : igual;
  }
  actual = nuevo;
  for (const f of oyentes) f();
}

function guardarEnDispositivo(clave: ClavePrivada | null): boolean {
  try {
    if (clave) globalThis.localStorage.setItem(ENTRADA_CLAVE, JSON.stringify(clave));
    else globalThis.localStorage.removeItem(ENTRADA_CLAVE);
    return true;
  } catch {
    return false;
  }
}

/** Al arrancar: recupera la clave si se pidió recordarla. */
export function recuperarClave(): void {
  let texto: string | null = null;
  try {
    texto = globalThis.localStorage.getItem(ENTRADA_CLAVE);
  } catch {
    texto = null;
  }
  const clave = texto === null ? null : claveDesdeJSON(texto);
  if (clave) poner({ clave, recordada: true, mostrar: true });
}

/** Pone la clave. Devuelve false si se pidió recordarla y el navegador no deja guardarla. */
export function usarNuevaClave(clave: ClavePrivada, recordar: boolean): boolean {
  const guardada = recordar ? guardarEnDispositivo(clave) : (guardarEnDispositivo(null), false);
  poner({ clave, recordada: guardada, mostrar: true });
  return guardada === recordar;
}

export function recordarClave(recordar: boolean): boolean {
  return actual.clave ? usarNuevaClave(actual.clave, recordar) : true;
}

export function olvidarClave(): void {
  guardarEnDispositivo(null);
  poner(SIN_CLAVE);
}

export function mostrarNombres(mostrar: boolean): void {
  poner({ ...actual, mostrar });
}

/** Nombre completo en los textos que salen para el equipo, se muestre lo que se muestre en pantalla. */
export function conNombres(texto: string): string {
  return completo(texto);
}

/** Nombre de un código, o null si no hay clave o no figura en ella. */
export function nombreDe(codigo: string): string | null {
  const n = completo(codigo);
  return n === codigo ? null : n;
}

export function usarClave(): EstadoClave {
  const [, repintar] = useState(0);
  useEffect(() => {
    const f = () => repintar((n) => n + 1);
    oyentes.add(f);
    f();
    return () => {
      oyentes.delete(f);
    };
  }, []);
  return actual;
}

// ───────────────────────── Capa de pintado ─────────────────────────

const ATRIBUTOS = ['title', 'aria-label'] as const;

function traducirHijos(x: unknown): unknown {
  if (typeof x === 'string') return corto(x);
  return Array.isArray(x) ? x.map(traducirHijos) : x;
}

/**
 * Se instala una vez. Con la clave puesta y los nombres visibles, traduce el texto, el título y la etiqueta accesible
 * de cada elemento. No toca lo que se escribe en los campos ni lo marcado con `translate={false}`.
 */
export function instalarTraduccion(): void {
  const previo = options.vnode;
  options.vnode = (v: VNode) => {
    if (actual.clave && actual.mostrar && (typeof v.type === 'string' || v.type === Fragment) && v.type !== 'textarea') {
      const p = v.props as Record<string, unknown>;
      if (p['translate'] !== false) {
        if (p['children'] !== undefined) p['children'] = traducirHijos(p['children']);
        for (const a of ATRIBUTOS) {
          const t = p[a];
          if (typeof t === 'string') p[a] = completo(t);
        }
      }
    }
    previo?.(v);
  };
}
