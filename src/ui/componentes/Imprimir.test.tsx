// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearEstadoEjemplo, IDS_EJEMPLO } from '../../datos-ejemplo/ejemplo';
import { asignar } from '../../edicion/cuadrante';
import { Imprimir } from './Imprimir';

const LUNES = '2026-11-23';
let raiz: HTMLElement;
afterEach(() => {
  render(null, raiz);
  document.body.innerHTML = '';
});
const boton = (t: string) => [...raiz.querySelectorAll('button')].find((b) => b.textContent?.trim() === t)!;

describe('Imprimir', () => {
  it('prepara una hoja por área y llama a la impresión; vacía no deja', async () => {
    raiz = document.body.appendChild(document.createElement('div'));
    const imprimir = vi.fn();
    const vacio = crearEstadoEjemplo();
    const lleno = asignar(vacio, LUNES, { fecha: LUNES, puestoId: IDS_EJEMPLO.puestos.caja1, franjaId: 'franja-caja-1', plaza: 0 }, 'per-07', { todoElBloque: true });
    const pintar = (e: typeof vacio) => act(() => render(<Imprimir estado={e} lunes={LUNES} areaId={IDS_EJEMPLO.areas.caja} imprimir={imprimir} />, raiz));
    await pintar(vacio);
    await act(() => boton('Imprimir').click());
    expect(boton('Imprimir o guardar PDF').disabled).toBe(true);
    await pintar(lleno);
    await act(() => boton('Imprimir o guardar PDF').click());
    expect(imprimir).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('.hoja-impresa')).toHaveLength(1);
    expect(document.querySelector('#impresion')?.textContent).toContain('EMP-07');
    await act(() => raiz.querySelector<HTMLInputElement>('#imprimir-areas')!.click());
    await act(() => boton('Imprimir o guardar PDF').click());
    expect(document.querySelectorAll('.hoja-impresa')).toHaveLength(3);
  });
});
