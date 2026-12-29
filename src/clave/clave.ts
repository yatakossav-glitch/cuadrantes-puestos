/**
 * Clave privada: qué nombre corresponde a cada código. Funciones puras.
 * La clave NUNCA forma parte de `EstadoApp`: así ni los datos guardados ni las copias pueden contener nombres.
 */
export interface EntradaClave {
  codigo: string;
  nombre: string;
  /** Nombre para casillas pequeñas; null = se usa `nombre`. */
  corto: string | null;
  /** Otras formas en que aparece escrito (solo para emparejar). */
  variantes: string[];
}
export interface ClavePrivada {
  entradas: EntradaClave[];
}
export type LecturaClave = { ok: true; clave: ClavePrivada; avisos: string[] } | { ok: false; error: string };

/** Minúsculas, sin tildes ni signos y con espacios simples: «Pérez, Ana» → «perez ana». */
export function normalizarNombre(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const limpiar = (t: string | undefined): string => (t ?? '').replace(/\s+/g, ' ').trim();
const tieneFormaDeCodigo = (t: string): boolean => /^(?=.*\d)[\p{L}\d][\p{L}\d_.-]{1,23}$/u.test(t);

interface Columnas {
  codigo: number;
  nombre: number;
  corto: number;
  variantes: number;
}

function columnasDeCabecera(fila: readonly string[]): Columnas | null {
  const c = fila.map(normalizarNombre);
  const codigo = c.findIndex((t) => /^(codigo|cod|clave|id)\b/.test(t));
  const corto = c.findIndex((t) => t.includes('corto'));
  const variantes = c.findIndex((t) => t.includes('variante'));
  const nombre = c.findIndex((t, i) => i !== corto && i !== variantes && i !== codigo && /nombre|empleado|persona/.test(t));
  return codigo >= 0 && nombre >= 0 ? { codigo, nombre, corto, variantes } : null;
}

/** Lee la clave de una tabla (hoja de Excel o texto pegado), con o sin cabecera. */
export function leerClaveDeFilas(filas: readonly (readonly string[])[]): LecturaClave {
  let columnas: Columnas = { codigo: 0, nombre: 1, corto: -1, variantes: 2 };
  let desde = 0;
  for (let i = 0; i < Math.min(filas.length, 10); i += 1) {
    const c = columnasDeCabecera(filas[i] ?? []);
    if (!c) continue;
    columnas = c;
    desde = i + 1;
    break;
  }
  const entradas = new Map<string, EntradaClave>();
  const repetidos = new Set<string>();
  let ignoradas = 0;
  for (const fila of filas.slice(desde)) {
    const codigo = limpiar(fila[columnas.codigo]).toUpperCase();
    const nombre = limpiar(fila[columnas.nombre]);
    if (codigo === '' && nombre === '') continue;
    if (!tieneFormaDeCodigo(codigo) || nombre === '' || !/\p{L}/u.test(nombre)) {
      ignoradas += 1;
      continue;
    }
    if (entradas.has(codigo)) repetidos.add(codigo);
    const variantes = fila[columnas.variantes] ?? '';
    entradas.set(codigo, {
      codigo,
      nombre,
      corto: limpiar(fila[columnas.corto]) || null,
      variantes: [...new Set([variantes, ...variantes.split(/[;/|,\n]/)].map(limpiar).filter((v) => /\p{L}/u.test(v)))],
    });
  }
  if (entradas.size === 0) {
    return { ok: false, error: 'No encuentro la clave. Hace falta una tabla con una columna «Código» y otra «Nombre».' };
  }
  const avisos: string[] = [];
  if (repetidos.size > 0) avisos.push(`Códigos repetidos (vale la última fila): ${[...repetidos].join(', ')}`);
  if (ignoradas > 0) avisos.push(ignoradas === 1 ? '1 fila sin código o sin nombre se ha ignorado' : `${ignoradas} filas sin código o sin nombre se han ignorado`);
  return { ok: true, clave: { entradas: [...entradas.values()] }, avisos };
}

/** Texto pegado desde Excel (tabuladores) o CSV con «;» o «,». */
export function leerClaveDeTexto(texto: string): LecturaClave {
  const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim() !== '');
  const separador = ['\t', ';', ','].find((s) => lineas.some((l) => l.includes(s))) ?? '\t';
  return leerClaveDeFilas(lineas.map((l) => l.split(separador).map((c) => c.trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"'))));
}

/** Clave guardada como JSON; null si no tiene la forma esperada. */
export function claveDesdeJSON(texto: string): ClavePrivada | null {
  try {
    const x: unknown = JSON.parse(texto);
    if (typeof x !== 'object' || x === null || !('entradas' in x) || !Array.isArray(x.entradas)) return null;
    const bien = (e: unknown): e is EntradaClave =>
      typeof e === 'object' && e !== null &&
      'codigo' in e && typeof e.codigo === 'string' && 'nombre' in e && typeof e.nombre === 'string' &&
      'corto' in e && (e.corto === null || typeof e.corto === 'string') &&
      'variantes' in e && Array.isArray(e.variantes) && e.variantes.every((v) => typeof v === 'string');
    return x.entradas.length > 0 && x.entradas.every(bien) ? { entradas: x.entradas } : null;
  } catch {
    return null;
  }
}

/** Función que cambia cada código de la clave por su nombre dentro de cualquier texto. */
export function crearTraductor(clave: ClavePrivada, forma: 'corto' | 'completo' = 'corto'): (texto: string) => string {
  const nombres = new Map(clave.entradas.map((e) => [e.codigo, forma === 'corto' ? (e.corto ?? e.nombre) : e.nombre]));
  if (nombres.size === 0) return (t) => t;
  const codigos = [...nombres.keys()].sort((a, b) => b.length - a.length).map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Solo el código entero: «CL-1» no debe tocar «CL-10» ni «ACL-1».
  const patron = new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${codigos.join('|')})(?![\\p{L}\\p{N}_]|-[\\p{L}\\p{N}])`, 'gu');
  return (texto) => texto.replace(patron, (c) => nombres.get(c) ?? c);
}

/** Nombre normalizado → código. Lo que sirve para dos personas distintas se descarta. */
export function codigosPorNombre(clave: ClavePrivada): Map<string, string> {
  const mapa = new Map<string, string>();
  const ambiguos = new Set<string>();
  for (const e of clave.entradas) {
    for (const forma of [e.nombre, ...e.variantes]) {
      const n = normalizarNombre(forma);
      if (n === '') continue;
      const previo = mapa.get(n);
      if (previo !== undefined && previo !== e.codigo) ambiguos.add(n);
      mapa.set(n, e.codigo);
    }
  }
  for (const n of ambiguos) mapa.delete(n);
  return mapa;
}

export interface HorarioConCodigos {
  texto: string;
  emparejadas: number;
  /** Primera casilla (número o código) de las filas con nombre que no está en la clave. */
  sinClave: string[];
}

/**
 * Cambia en un horario pegado «número + nombre» por el código de la clave, antes de leerlo:
 * así el horario se guarda en la persona correcta y el nombre no llega a los datos de la app.
 */
export function ponerCodigosEnHorario(texto: string, clave: ClavePrivada): HorarioConCodigos {
  const porNombre = codigosPorNombre(clave);
  const codigos = new Set(clave.entradas.map((e) => e.codigo));
  let emparejadas = 0;
  const sinClave: string[] = [];
  const lineas = texto.split('\n').map((linea) => {
    if (!linea.includes('\t')) return linea;
    const celdas = linea.split('\t');
    for (let i = 0; i < Math.min(3, celdas.length); i += 1) {
      const codigo = porNombre.get(normalizarNombre(celdas[i] ?? ''));
      if (codigo === undefined) continue;
      emparejadas += 1;
      if (i === 0) celdas[0] = codigo;
      else {
        celdas[i - 1] = codigo;
        celdas[i] = '';
      }
      return celdas.join('\t');
    }
    const primera = limpiar(celdas[0]).toUpperCase();
    if (tieneFormaDeCodigo(primera) && !codigos.has(primera)) sinClave.push(primera);
    return linea;
  });
  return { texto: lineas.join('\n'), emparejadas, sinClave };
}
