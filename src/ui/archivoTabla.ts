import { ErrorExcel, leerHojas } from '../clave/excel';

const MAX_ARCHIVO = 20 * 1024 * 1024;

export async function bytesDe(archivo: File): Promise<Uint8Array<ArrayBuffer>> {
  if (archivo.size > MAX_ARCHIVO) throw new ErrorExcel('El archivo es demasiado grande.');
  return new Uint8Array(await archivo.arrayBuffer());
}

/** Texto de un .csv: UTF-8 o, si no lo es, el que usa Excel en Windows. */
function decodificar(datos: Uint8Array<ArrayBuffer>): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(datos);
  } catch {
    return new TextDecoder('windows-1252').decode(datos);
  }
}

const celdaTSV = (c: string): string => (/[\t\n\r"]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c);

/** Cada hoja del archivo, como el texto que se obtendría al copiarla y pegarla desde Excel. */
export async function textosDeArchivo(archivo: File): Promise<string[]> {
  const datos = await bytesDe(archivo);
  if (/\.(csv|txt|tsv)$/i.test(archivo.name)) return [decodificar(datos)];
  return (await leerHojas(datos)).map((filas) => filas.map((f) => f.map(celdaTSV).join('\t')).join('\n'));
}
