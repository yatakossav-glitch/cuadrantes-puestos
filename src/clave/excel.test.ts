import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { abrirZip, crearZip, leerHojas, traducirExcel } from './excel';

const u8 = (t: string) => new TextEncoder().encode(t);
const NS = 'xmlns="x"';
const libro = (): Map<string, Uint8Array> =>
  new Map([
    ['[Content_Types].xml', u8('<Types/>')],
    ['xl/sharedStrings.xml', u8(`<sst ${NS}><si><t>AA-01</t></si><si><r><t>Uno &amp; </t></r><r><t xml:space="preserve">dos</t></r></si></sst>`)],
    ['xl/worksheets/sheet1.xml', u8(`<worksheet ${NS}><sheetData><row r="1"><c r="A1" t="s" s="3"><v>0</v></c><c r="B1" s="2"/><c r="C1" t="inlineStr"><is><t>AA-01 / BB-02</t></is></c></row><row r="2"><c r="B2"><v>7</v></c><c r="C2" t="s"><v>1</v></c></row></sheetData></worksheet>`)],
  ]);
/** El mismo ZIP con las entradas comprimidas, como los hace Excel. */
function comprimido(m: Map<string, Uint8Array>): Uint8Array<ArrayBuffer> {
  const z = crearZip(new Map([...m].map(([n, d]) => [n, new Uint8Array(deflateRawSync(d))])));
  const v = new DataView(z.buffer);
  for (let i = 0; i + 4 < z.length; i += 1) if (v.getUint32(i, true) === 0x02014b50) v.setUint16(i + 10, 8, true);
  return z;
}

describe('excel en el dispositivo', () => {
  it('el ZIP va y vuelve, también comprimido', async () => {
    for (const z of [crearZip(libro()), comprimido(libro())]) {
      expect([...(await abrirZip(z))].map(([n, d]) => [n, new TextDecoder().decode(d)])).toEqual([...libro()].map(([n, d]) => [n, new TextDecoder().decode(d)]));
    }
  });
  it('lee textos compartidos, en línea, números y casillas vacías', async () => {
    expect(await leerHojas(comprimido(libro()))).toEqual([[['AA-01', '', 'AA-01 / BB-02'], ['', '7', 'Uno & dos']]]);
  });
  it('traduce sin tocar el formato y escapa los nombres', async () => {
    const r = await traducirExcel(comprimido(libro()), (t) => t.replace('AA-01', 'Uno <&> más'));
    expect(r.cambios).toBe(2);
    expect((await leerHojas(r.datos))[0]?.[0]).toEqual(['Uno <&> más', '', 'Uno <&> más / BB-02']);
    expect(new TextDecoder().decode((await abrirZip(r.datos)).get('xl/worksheets/sheet1.xml'))).toContain('<c r="A1" t="s" s="3">');
  });
  it('explica lo que no es un .xlsx', async () => {
    await expect(leerHojas(u8('hola'))).rejects.toThrow('no es un Excel .xlsx');
    await expect(leerHojas(crearZip(new Map([['a.txt', u8('x')]])))).rejects.toThrow('no es un Excel .xlsx');
  });
});
