/** Fechas y horas de un .xlsx: Excel las guarda como números y es el formato de la celda el que dice qué son. Puro. */
type Clase = 'fecha' | 'hora' | 'fechaHora';

const DIAS_1904 = 1462;
const dos = (n: number): string => String(n).padStart(2, '0');

function claseDeIncorporado(id: number): Clase | null {
  if (id >= 14 && id <= 17) return 'fecha';
  if (id === 22) return 'fechaHora';
  if ((id >= 18 && id <= 21) || (id >= 45 && id <= 47)) return 'hora';
  return null;
}

/** Qué representa un formato escrito a mano, p. ej. «ddd dd/mm» o «[h]:mm». */
export function claseDeFormato(codigo: string): Clase | null {
  const limpio = codigo
    .replace(/"[^"]*"|\\.|_./g, '')
    .replace(/\[(h+|m+|s+)\]/gi, '$1')
    .replace(/\[[^\]]*\]/g, '')
    .toLowerCase();
  if (limpio.includes('general')) return null;
  const hora = /[hs]/.test(limpio);
  const fecha = /[dy]/.test(limpio) || (/m/.test(limpio) && !hora);
  return fecha && hora ? 'fechaHora' : fecha ? 'fecha' : hora ? 'hora' : null;
}

/** Por cada estilo de celda (atributo `s`), qué representa su número. */
export function clasesDeEstilos(xml: string): (Clase | null)[] {
  const propios = new Map<number, string>();
  for (const m of xml.matchAll(/<(?:\w+:)?numFmt\s([^>]*)>/g)) {
    const id = /numFmtId="(\d+)"/.exec(m[1] ?? '')?.[1];
    const codigo = /formatCode="([^"]*)"/.exec(m[1] ?? '')?.[1];
    if (id && codigo !== undefined) propios.set(Number(id), codigo.replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
  }
  const celdas = /<(?:\w+:)?cellXfs[^>]*>([\s\S]*?)<\/(?:\w+:)?cellXfs>/.exec(xml)?.[1] ?? '';
  return [...celdas.matchAll(/<(?:\w+:)?xf\s([^>]*)>/g)].map((m) => {
    const id = Number(/numFmtId="(\d+)"/.exec(m[1] ?? '')?.[1] ?? 0);
    const propio = propios.get(id);
    return propio !== undefined ? claseDeFormato(propio) : claseDeIncorporado(id);
  });
}

function textoHora(fraccion: number): string {
  const min = Math.round(fraccion * 1440);
  return `${dos(Math.floor(min / 60))}:${dos(min % 60)}`;
}

/** «46356» → «30/11/2026»; «0,638889» → «15:20». Si no es un número o no hay clase, el texto tal cual. */
export function textoDeNumero(valor: string, clase: Clase | null | undefined, desde1904 = false): string {
  const n = Number(valor);
  if (!clase || valor.trim() === '' || !Number.isFinite(n) || n < 0) return valor;
  if (clase === 'hora') return textoHora(n > 1 ? n % 1 : n);
  if (clase === 'fechaHora' && n < 1) return textoHora(n);
  const f = new Date(Date.UTC(1899, 11, 30) + (Math.floor(n) + (desde1904 ? DIAS_1904 : 0)) * 86_400_000);
  if (Number.isNaN(f.getTime())) return valor;
  return `${dos(f.getUTCDate())}/${dos(f.getUTCMonth() + 1)}/${f.getUTCFullYear()}`;
}
