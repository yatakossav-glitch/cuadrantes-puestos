import { describe, expect, it } from 'vitest';
import { crearZip, leerHojas } from './excel';
import { claseDeFormato, textoDeNumero } from './numeros';

const u8 = (t: string) => new TextEncoder().encode(t);

describe('fechas y horas de Excel', () => {
  it('reconoce los formatos escritos a mano', () => {
    expect(['ddd dd/mm', 'mmm', 'hh:mm', '[h]:mm', 'dd/mm/yyyy hh:mm', '0.00', 'General', '0" días"', '[Red]0'].map(claseDeFormato)).toEqual([
      'fecha', 'fecha', 'hora', 'hora', 'fechaHora', null, null, null, null,
    ]);
  });
  it('convierte los números', () => {
    expect(textoDeNumero('46356', 'fecha')).toBe('30/11/2026');
    expect(textoDeNumero('0.6388888888888888', 'hora')).toBe('15:20');
    expect(textoDeNumero('1', 'hora')).toBe('24:00');
    expect(textoDeNumero('10000001', null)).toBe('10000001');
  });
  it('lee una hoja con cabecera de fechas y horas sueltas', async () => {
    const libro = new Map([
      ['xl/styles.xml', u8('<styleSheet><numFmts count="1"><numFmt numFmtId="164" formatCode="ddd\\ dd/mm"/></numFmts><cellStyleXfs><xf numFmtId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="20"><alignment/></xf></cellXfs></styleSheet>')],
      ['xl/worksheets/sheet1.xml', u8('<worksheet><sheetData><row r="1"><c r="B1" s="1"><v>46356</v></c></row><row r="2"><c r="A2" s="0"><v>10000001</v></c><c r="B2" s="2"><v>0.4166666667</v></c></row></sheetData></worksheet>')],
    ]);
    expect(await leerHojas(crearZip(libro))).toEqual([[['', '30/11/2026'], ['10000001', '10:00']]]);
  });
});
