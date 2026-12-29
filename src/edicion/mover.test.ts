import { describe, expect, it } from 'vitest';
import { crearEstadoEjemplo, IDS_EJEMPLO } from '../datos-ejemplo/ejemplo';
import type { EstadoApp } from '../modelo/tipos';
import { asignar, bloquear, type HuecoEditable } from './cuadrante';
import { mover } from './mover';

const LUNES = '2026-11-23';
const caja = (franjaId: string, plaza = 0, fecha = '2026-11-24'): HuecoEditable => ({ fecha, puestoId: IDS_EJEMPLO.puestos.caja1, franjaId, plaza });
const poner = (e: EstadoApp, h: HuecoEditable, p: string, bloque = true) => asignar(e, LUNES, h, p, { todoElBloque: bloque });
const mapa = (e: EstadoApp) =>
  Object.fromEntries((e.cuadrantes[LUNES]?.asignaciones ?? []).flatMap((a) => (a.tipo === 'puesto' ? [[`${a.fecha.slice(8)} ${a.franjaId}`, a.personaId]] : [])));

describe('mover', () => {
  it('mueve el bloque entero a un hueco vacío', () => {
    const e = poner(crearEstadoEjemplo(), caja('franja-caja-1'), 'per-07');
    const r = mover(e, LUNES, caja('franja-caja-2'), caja('franja-caja-3', 0, '2026-11-25'));
    expect(r.ok && r.intercambio).toBeNull();
    expect(r.ok && mapa(r.estado)).toEqual({ '25 franja-caja-3': 'per-07', '25 franja-caja-4': 'per-07' });
  });
  it('intercambia si el destino está ocupado', () => {
    const e = poner(poner(crearEstadoEjemplo(), caja('franja-caja-1'), 'per-07'), caja('franja-caja-3'), 'per-08');
    const r = mover(e, LUNES, caja('franja-caja-1'), caja('franja-caja-4'));
    expect(r.ok && r.intercambio).toBe('per-08');
    expect(r.ok && mapa(r.estado)).toEqual({ '24 franja-caja-1': 'per-08', '24 franja-caja-2': 'per-08', '24 franja-caja-3': 'per-07', '24 franja-caja-4': 'per-07' });
  });
  it('en un bloque repartido solo cambia lo de la persona elegida: nadie se pierde', () => {
    let e = poner(crearEstadoEjemplo(), caja('franja-caja-1'), 'per-07');
    e = poner(poner(e, caja('franja-caja-3'), 'per-08', false), caja('franja-caja-4'), 'per-09', false);
    const r = mover(e, LUNES, caja('franja-caja-1'), caja('franja-caja-3'));
    expect(r.ok && mapa(r.estado)).toEqual({ '24 franja-caja-1': 'per-08', '24 franja-caja-2': 'per-08', '24 franja-caja-3': 'per-07', '24 franja-caja-4': 'per-09' });
  });
  it('no toca los candados ni mueve lo vacío, y no cambia la entrada', () => {
    const e = poner(crearEstadoEjemplo(), caja('franja-caja-1'), 'per-07');
    const ids = e.cuadrantes[LUNES]!.asignaciones.map((a) => a.id);
    const copia = structuredClone(e);
    expect(mover(bloquear(e, LUNES, ids, true), LUNES, caja('franja-caja-1'), caja('franja-caja-3'))).toMatchObject({ ok: false, error: expect.stringContaining('candado') });
    expect(mover(e, LUNES, caja('franja-caja-3'), caja('franja-caja-1')).ok).toBe(false);
    mover(e, LUNES, caja('franja-caja-1'), caja('franja-caja-3'));
    expect(e).toEqual(copia);
  });
});
