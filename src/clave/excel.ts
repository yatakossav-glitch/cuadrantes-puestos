/**
 * Lectura y traducción de archivos .xlsx en el propio dispositivo, sin dependencias: un .xlsx es un ZIP con XML dentro
 * y el navegador ya sabe descomprimir (DecompressionStream). Nada de esto toca la red.
 */
import { clasesDeEstilos, textoDeNumero } from './numeros';

const DESCOMPRIMIDO_MAX = 60 * 1024 * 1024;

export class ErrorExcel extends Error {}

const NO_ES_XLSX = 'Este archivo no es un Excel .xlsx. Si es un .xls antiguo, ábrelo y guárdalo como .xlsx.';

async function inflar(datos: Uint8Array<ArrayBuffer>, max: number): Promise<Uint8Array<ArrayBuffer>> {
  const lector = new Blob([datos]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const trozos: Uint8Array<ArrayBuffer>[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      await lector.cancel();
      throw new ErrorExcel('El Excel es demasiado grande.');
    }
    trozos.push(value);
  }
  return new Uint8Array(await new Blob(trozos).arrayBuffer());
}

/** Contenido de un ZIP, en su orden original. */
export async function abrirZip(datos: Uint8Array<ArrayBuffer>): Promise<Map<string, Uint8Array<ArrayBuffer>>> {
  const v = new DataView(datos.buffer, datos.byteOffset, datos.byteLength);
  let fin = -1;
  for (let i = datos.length - 22; i >= Math.max(0, datos.length - 65557); i -= 1) {
    if (v.getUint32(i, true) === 0x06054b50) {
      fin = i;
      break;
    }
  }
  if (fin < 0) throw new ErrorExcel(NO_ES_XLSX);
  const archivos = new Map<string, Uint8Array<ArrayBuffer>>();
  let resto = DESCOMPRIMIDO_MAX;
  try {
    let p = v.getUint32(fin + 16, true);
    for (let n = v.getUint16(fin + 10, true); n > 0; n -= 1) {
      if (v.getUint32(p, true) !== 0x02014b50) throw new ErrorExcel(NO_ES_XLSX);
      const metodo = v.getUint16(p + 10, true);
      const comprimido = v.getUint32(p + 20, true);
      const largoNombre = v.getUint16(p + 28, true);
      const local = v.getUint32(p + 42, true);
      const nombre = new TextDecoder().decode(datos.subarray(p + 46, p + 46 + largoNombre));
      const inicio = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      const bruto = datos.slice(inicio, inicio + comprimido);
      if (metodo !== 0 && metodo !== 8) throw new ErrorExcel('El Excel está protegido o usa un formato que no puedo leer.');
      const contenido = metodo === 0 ? bruto : await inflar(bruto, resto);
      resto -= contenido.length;
      if (!nombre.endsWith('/')) archivos.set(nombre, contenido);
      p += 46 + largoNombre + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
  } catch (e) {
    throw e instanceof ErrorExcel ? e : new ErrorExcel('El Excel está dañado y no se puede leer.');
  }
  return archivos;
}

const TABLA_CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(datos: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of datos) c = (TABLA_CRC[(c ^ b) & 0xff] ?? 0) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** ZIP sin comprimir (válido para Excel). */
export function crearZip(archivos: ReadonlyMap<string, Uint8Array>): Uint8Array<ArrayBuffer> {
  const partes: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let posicion = 0;
  for (const [nombre, contenido] of archivos) {
    const n = new TextEncoder().encode(nombre);
    const crc = crc32(contenido);
    const comun = (b: DataView, o: number) => {
      b.setUint16(o, 20, true);
      b.setUint16(o + 2, 0x0800, true); // nombres en UTF-8
      b.setUint16(o + 8, 0x21, true); // 1 de enero de 1980
      b.setUint32(o + 10, crc, true);
      b.setUint32(o + 14, contenido.length, true);
      b.setUint32(o + 18, contenido.length, true);
      b.setUint16(o + 22, n.length, true);
    };
    const cab = new DataView(new ArrayBuffer(30));
    cab.setUint32(0, 0x04034b50, true);
    comun(cab, 4);
    partes.push(new Uint8Array(cab.buffer), n, contenido);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    comun(c, 6);
    c.setUint32(42, posicion, true);
    central.push(new Uint8Array(c.buffer), n);
    posicion += 30 + n.length + contenido.length;
  }
  const largoCentral = central.reduce((s, x) => s + x.length, 0);
  const f = new DataView(new ArrayBuffer(22));
  f.setUint32(0, 0x06054b50, true);
  f.setUint16(8, archivos.size, true);
  f.setUint16(10, archivos.size, true);
  f.setUint32(12, largoCentral, true);
  f.setUint32(16, posicion, true);
  const todo = [...partes, ...central, new Uint8Array(f.buffer)];
  const salida = new Uint8Array(todo.reduce((s, x) => s + x.length, 0));
  let o = 0;
  for (const x of todo) {
    salida.set(x, o);
    o += x.length;
  }
  return salida;
}

// ───────────────────────── XML ─────────────────────────

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const desescapar = (t: string): string =>
  t.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (todo, hex: string | undefined, dec: string | undefined, nom: string | undefined) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : (ENTIDADES[nom ?? ''] ?? todo),
  );
const escapar = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TEXTO = /(<(?:\w+:)?t(?:\s[^>]*)?>)([^<]*)(<\/(?:\w+:)?t>)/g;
const textoDe = (xml: string): string => [...xml.matchAll(TEXTO)].map((m) => desescapar(m[2] ?? '')).join('');

function columna(ref: string): number {
  let n = 0;
  for (const c of ref.replace(/\d+$/, '')) n = n * 26 + c.charCodeAt(0) - 64;
  return n - 1;
}

/** Filas de texto de cada hoja del libro. */
export async function leerHojas(datos: Uint8Array<ArrayBuffer>): Promise<string[][][]> {
  const zip = await abrirZip(datos);
  const xml = (n: string): string => new TextDecoder().decode(zip.get(n));
  const comunes = [...xml('xl/sharedStrings.xml').matchAll(/<(?:\w+:)?si(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?si>/g)].map((m) => textoDe(m[1] ?? ''));
  const hojas = [...zip.keys()].filter((n) => /^xl\/worksheets\/[^/]+\.xml$/.test(n)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (hojas.length === 0) throw new ErrorExcel(NO_ES_XLSX);
  const clases = clasesDeEstilos(xml('xl/styles.xml'));
  const desde1904 = /date1904="(?:1|true)"/.test(xml('xl/workbook.xml'));
  return hojas.map((n) =>
    [...xml(n).matchAll(/<(?:\w+:)?row(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?row>/g)].map((fila) => {
      const celdas: string[] = [];
      for (const c of (fila[1] ?? '').matchAll(/<(?:\w+:)?c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const attrs = c[1] ?? '';
        const dentro = c[2] ?? '';
        const ref = /\sr="([A-Z]+\d+)"/.exec(attrs)?.[1];
        const valor = /<(?:\w+:)?v(?:\s[^>]*)?>([^<]*)</.exec(dentro)?.[1];
        const i = ref ? columna(ref) : celdas.length;
        if (i > 16383) continue;
        while (celdas.length < i) celdas.push('');
        if (/\st="s"/.test(attrs)) celdas[i] = comunes[Number(valor)] ?? '';
        else if (valor === undefined) celdas[i] = textoDe(dentro);
        else if (/\st="(?!n")/.test(attrs)) celdas[i] = desescapar(valor);
        else celdas[i] = textoDeNumero(desescapar(valor), clases[Number(/\ss="(\d+)"/.exec(attrs)?.[1] ?? 0)], desde1904);
      }
      return celdas;
    }),
  );
}

/** Mismo libro con cada texto pasado por `traducir`. El formato no cambia. */
export async function traducirExcel(datos: Uint8Array<ArrayBuffer>, traducir: (t: string) => string): Promise<{ datos: Uint8Array<ArrayBuffer>; cambios: number }> {
  const zip = await abrirZip(datos);
  if (![...zip.keys()].some((n) => n.startsWith('xl/worksheets/'))) throw new ErrorExcel(NO_ES_XLSX);
  let cambios = 0;
  const salida = new Map<string, Uint8Array>();
  for (const [nombre, contenido] of zip) {
    if (!/^xl\/(sharedStrings|worksheets\/[^/]+|comments\d*|comments\/[^/]+)\.xml$/.test(nombre)) {
      salida.set(nombre, contenido);
      continue;
    }
    const xml = new TextDecoder().decode(contenido).replace(TEXTO, (todo, abre: string, texto: string, cierra: string) => {
      const antes = desescapar(texto);
      const despues = traducir(antes);
      if (antes === despues) return todo;
      cambios += 1;
      return `${abre}${escapar(despues)}${cierra}`;
    });
    salida.set(nombre, new TextEncoder().encode(xml));
  }
  return { datos: crearZip(salida), cambios };
}
