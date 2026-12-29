import { describe, expect, it } from 'vitest';
import { claveDesdeJSON, codigosPorNombre, crearTraductor, leerClaveDeFilas, leerClaveDeTexto, ponerCodigosEnHorario, type ClavePrivada } from './clave';

const CABECERA = ['Código', 'Nombre Completo (Referencia)', 'Variantes en el Excel Original'];
const FILAS = [CABECERA, ['AA-01', 'PERSONA UNO', 'P. UNO / Uno'], ['AA-10', 'Persona Diez', ''], ['BB-02', 'Pérsona, Dós', 'DOS; P DOS']];
function clave(filas: string[][] = FILAS): ClavePrivada {
  const r = leerClaveDeFilas(filas);
  if (!r.ok) throw new Error(r.error);
  return r.clave;
}

describe('leer la clave', () => {
  it('reconoce la cabecera, las variantes y el nombre corto en cualquier orden', () => {
    expect(clave().entradas.map((e) => [e.codigo, e.nombre, e.corto])).toEqual([['AA-01', 'PERSONA UNO', null], ['AA-10', 'Persona Diez', null], ['BB-02', 'Pérsona, Dós', null]]);
    const c = clave([['Título'], [], ['Nombre corto', 'Nombre completo', 'Código'], ['Uno', 'Persona Uno', 'aa-01']]);
    expect(c.entradas[0]).toMatchObject({ codigo: 'AA-01', nombre: 'Persona Uno', corto: 'Uno' });
  });
  it('vale pegada sin cabecera, con tabuladores o punto y coma, y con números de empleado', () => {
    for (const s of ['\t', ';']) {
      const r = leerClaveDeTexto(`10000001${s}PERSONA UNO\r\nAA-02${s}PERSONA DOS\r\n`);
      expect(r.ok && r.clave.entradas.map((e) => e.codigo)).toEqual(['10000001', 'AA-02']);
    }
  });
  it('avisa de repetidos y filas incompletas, y rechaza lo que no es una clave', () => {
    const r = leerClaveDeFilas([...FILAS, ['AA-01', 'OTRA'], ['CC-03', '']]);
    expect(r.ok && r.avisos).toEqual(['Códigos repetidos (vale la última fila): AA-01', '1 fila sin código o sin nombre se ha ignorado']);
    expect(leerClaveDeFilas([['TURNO', 'LUNES'], ['MAÑANA', 'AA-01']]).ok).toBe(false);
  });
  it('va y vuelve de JSON y descarta lo que no tiene su forma', () => {
    expect(claveDesdeJSON(JSON.stringify(clave()))).toEqual(clave());
    for (const t of ['', 'null', '{}', '{"entradas":[]}', '{"entradas":[{"codigo":1}]}']) expect(claveDesdeJSON(t)).toBeNull();
  });
});

describe('traducir', () => {
  it('cambia solo códigos enteros, también dobles y dentro de frases', () => {
    const t = crearTraductor(clave());
    expect(t('AA-01 / BB-02')).toBe('PERSONA UNO / Pérsona, Dós');
    expect(t('Titulares: AA-01 y AA-10.')).toBe('Titulares: PERSONA UNO y Persona Diez.');
    expect(t('AA-010 XAA-01 AA-01-B CC-03')).toBe('AA-010 XAA-01 AA-01-B CC-03');
  });
  it('usa el nombre corto en pantalla y el completo al pedirlo', () => {
    const c: ClavePrivada = { entradas: [{ codigo: 'AA-01', nombre: 'Persona Uno', corto: 'Uno', variantes: [] }] };
    expect([crearTraductor(c)('AA-01'), crearTraductor(c, 'completo')('AA-01')]).toEqual(['Uno', 'Persona Uno']);
  });
});

describe('horario pegado con nombres', () => {
  it('pone el código en la fila y quita el número y el nombre', () => {
    const r = ponerCodigosEnHorario('10000001\tpersona uno\tL\t15:20 22:10\n10000002\tP DOS\tL\tL\n10000009\tNADIE\tL\tL\nAA-10\tL\tL', clave());
    expect(r.texto).toBe('AA-01\t\tL\t15:20 22:10\nBB-02\t\tL\tL\n10000009\tNADIE\tL\tL\nAA-10\tL\tL');
    expect([r.emparejadas, r.sinClave]).toEqual([2, ['10000009']]);
  });
  it('no empareja un nombre que vale para dos personas', () => {
    const c = clave([CABECERA, ['AA-01', 'PERSONA UNO', 'ANA'], ['AA-02', 'PERSONA DOS', 'Ana']]);
    expect(codigosPorNombre(c).has('ana')).toBe(false);
    expect(ponerCodigosEnHorario('1\tANA\tL', c).emparejadas).toBe(0);
  });
});
