// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it } from 'vitest';
import { crearEstadoEjemplo, IDS_EJEMPLO } from '../../datos-ejemplo/ejemplo';
import type { TablaExportada } from '../../exportar/excel';
import type { EstadoApp } from '../../modelo/tipos';
import { instalarTraduccion, olvidarClave, usarNuevaClave } from '../claveLocal';
import { CopiarExcel } from './CopiarExcel';

const L = '2026-11-23';
afterEach(() => olvidarClave());

it('con la clave, copia con nombres para el equipo y solo códigos para una IA (también en la vista previa)', async () => {
  instalarTraduccion();
  const base = crearEstadoEjemplo();
  const estado: EstadoApp = {
    ...base,
    personas: base.personas.map((p) => (p.codigo === 'EMP-01' ? { ...p, alias: 'ALIAS VIEJO' } : p)),
    cuadrantes: { [L]: { lunes: L, meta: { modo: null, semilla: null, generado: null }, asignaciones: [{ id: 'a', tipo: 'puesto', fecha: L, puestoId: IDS_EJEMPLO.puestos.pedidos, franjaId: 'franja-pedidos-m', plaza: 0, personaId: 'per-01', bloqueada: false, origen: 'manual' }] } },
  };
  usarNuevaClave({ entradas: [{ codigo: 'EMP-01', nombre: 'PERSONA UNO', corto: null, variantes: [] }] }, false);
  const copiadas: string[] = [];
  const copiar = async (t: TablaExportada) => {
    copiadas.push(JSON.stringify(t));
    return { ok: true as const };
  };
  const raiz = document.createElement('div');
  document.body.append(raiz); // sin esto, el radio no emite «change»
  await act(() => render(<CopiarExcel estado={estado} lunes={L} copiar={copiar} />, raiz));
  const boton = (t: string) => [...raiz.querySelectorAll('button')].find((b) => b.textContent?.trim() === t)!;
  await act(() => boton('Copiar para Excel').click());
  await act(() => boton('Copiar').click());
  await act(() => raiz.querySelector<HTMLInputElement>('#copiar-codigos')!.click());
  expect(raiz.querySelector('.vista-previa-copiar')!.textContent).toContain('EMP-01');
  await act(() => boton('Copiar').click());
  expect(copiadas[0]).toContain('PERSONA UNO');
  expect(copiadas[1]).toContain('EMP-01');
  expect(copiadas[1]).not.toMatch(/PERSONA UNO|ALIAS VIEJO/);
});
