// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { crearEstadoEjemplo } from '../../datos-ejemplo/ejemplo';
import { exportarRespaldo, importarRespaldo } from '../../persistencia/respaldo';
import { App } from '../App';
import { ENTRADA_CLAVE, instalarTraduccion, olvidarClave, recuperarClave } from '../claveLocal';
import { crearAlmacenApp, type AlmacenApp } from '../estado';

const TABLA = 'Código\tNombre\nEMP-01\tPERSONA UNO\nEMP-02\tPERSONA DOS';
let raiz: HTMLElement;
let almacen: AlmacenApp;
const boton = (t: string) => [...raiz.querySelectorAll('button')].find((b) => b.textContent?.trim().startsWith(t))!;
async function escribir(id: string, valor: string) {
  const el = raiz.querySelector<HTMLTextAreaElement>(`#${id}`)!;
  await act(() => {
    el.value = valor;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
async function cargar() {
  await escribir('clave-pegada', TABLA);
  await act(() => boton('Usar esta tabla').click());
}

beforeAll(() => instalarTraduccion());
beforeEach(async () => {
  localStorage.clear();
  raiz = document.createElement('div');
  document.body.append(raiz);
  almacen = crearAlmacenApp(crearEstadoEjemplo(), { guardar: () => ({ ok: true }) });
  await act(() => render(<App almacen={almacen} />, raiz));
});
afterEach(async () => {
  await act(() => olvidarClave());
  render(null, raiz);
  raiz.remove();
});

describe('clave privada', () => {
  it('muestra nombres en pantalla sin cambiar los datos, y se puede volver a los códigos', async () => {
    const antes = almacen.obtener();
    await cargar();
    expect(raiz.textContent).toContain('2 personas en la clave');
    const tabla = raiz.querySelector('.personas-tabla')!;
    expect(tabla.textContent).toContain('EMP-01PERSONA UNO');
    expect(raiz.querySelector('#panel-cuadrante')!.textContent).toContain('PERSONA UNO');
    expect(almacen.obtener()).toBe(antes);
    await act(() => boton('Ver códigos').click());
    expect(raiz.querySelector('#panel-cuadrante')!.textContent).not.toContain('PERSONA UNO');
    expect(boton('Ver nombres')).toBeTruthy();
  });

  it('por defecto no se guarda; si se pide, solo en su entrada; y al olvidarla desaparece', async () => {
    await cargar();
    expect(localStorage.length).toBe(0);
    await act(() => raiz.querySelector<HTMLInputElement>('#clave-recordar')!.click());
    expect(Object.keys(localStorage)).toEqual([ENTRADA_CLAVE]);
    await act(() => recuperarClave());
    expect(raiz.textContent).toContain('Se recuerda en este dispositivo');
    await act(() => boton('Olvidar la clave').click());
    expect(localStorage.length).toBe(0);
    expect(raiz.textContent).not.toContain('PERSONA UNO');
  });

  it('las copias de seguridad nunca llevan nombres', async () => {
    await cargar();
    const r = await importarRespaldo(await exportarRespaldo(almacen.obtener(), { sinAlias: false }));
    expect(r.ok && JSON.stringify(r.estado)).not.toContain('PERSONA');
  });

  it('el horario pegado con nombres se guarda en la persona de la clave, sin número ni nombre', async () => {
    await cargar();
    const n = almacen.obtener().personas.length;
    const area = raiz.querySelector<HTMLTextAreaElement>('#panel-horarios textarea')!;
    await act(() => {
      area.value = `10000001\tPersona Uno\t${Array(365).fill('15:20 22:10').join('\t')}`;
      area.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(() => boton('Leer horario').click());
    expect(raiz.textContent).toContain('1 fila reconocida por el nombre con tu clave');
    await act(() => boton('Guardar el horario de').click());
    await act(() => boton('Sí, guardar horario').click());
    const e = almacen.obtener();
    expect(e.personas).toHaveLength(n);
    const turnos = Object.values(e.horarios).flatMap((h) => h.turnos);
    expect(new Set(turnos.map((t) => t.personaId))).toEqual(new Set([e.personas.find((p) => p.codigo === 'EMP-01')!.id]));
    expect(JSON.stringify(e)).not.toMatch(/10000001|persona uno/i);
  });
});
