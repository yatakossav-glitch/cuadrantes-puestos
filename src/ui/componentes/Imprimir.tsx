import { render } from 'preact';
import { useMemo, useState } from 'preact/hooks';
import { tablaPorArea, tablaPorPersona, type TablaExportada } from '../../exportar/excel';
import type { EstadoApp, FechaISO, Id } from '../../modelo/tipos';
import { conNombres, usarClave } from '../claveLocal';
import { IconoImprimir } from '../iconos';
import './Imprimir.css';

type Que = 'vista' | 'areas' | 'persona';
const ID_HOJA = 'impresion';

export interface PropsImprimir {
  estado: EstadoApp;
  lunes: FechaISO;
  /** Área que se está viendo (null en la vista por persona). */
  areaId: Id | null;
  imprimir?: () => void;
}

function Hojas({ tablas }: { tablas: TablaExportada[] }) {
  return (
    <>
      {tablas.map((t) => (
        <section class="hoja-impresa" key={t.titulo}>
          <h1>{t.titulo}</h1>
          <table>
            <thead>
              <tr>{t.filas[0]?.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr>
            </thead>
            <tbody>
              {t.filas.slice(1).map((f, i) => (
                <tr key={i} class={i > 0 && f[0] !== t.filas[i]?.[0] ? 'otro-puesto' : ''}>
                  {f.map((c, j) => <td key={j}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}

/** Pinta las hojas fuera de la app (en pantalla no se ven), imprime y las quita. */
function imprimirTablas(tablas: TablaExportada[], imprimir: () => void): void {
  document.getElementById(ID_HOJA)?.remove();
  const caja = document.createElement('div');
  caja.id = ID_HOJA;
  document.body.append(caja);
  render(<Hojas tablas={tablas} />, caja);
  window.addEventListener('afterprint', () => setTimeout(() => caja.remove(), 500), { once: true });
  imprimir();
}

/** Botón «Imprimir»: la semana en A4 apaisado, también para guardarla como PDF. */
export function Imprimir({ estado, lunes, areaId, imprimir = () => window.print() }: PropsImprimir) {
  const [abierto, setAbierto] = useState(false);
  const [elegido, setQue] = useState<Que>('vista');
  const { clave, mostrar } = usarClave();
  const areas = useMemo(() => estado.areas.filter((a) => a.activa).sort((a, b) => a.planta - b.planta || a.orden - b.orden), [estado.areas]);
  const vista = areas.find((a) => a.id === areaId);
  const que: Que = elegido === 'vista' && !vista ? 'areas' : elegido;
  const vacia = (estado.cuadrantes[lunes]?.asignaciones.length ?? 0) === 0;
  const opciones: { valor: Que; texto: string }[] = [
    ...(vista ? [{ valor: 'vista' as const, texto: `Solo ${vista.nombre}` }] : []),
    { valor: 'areas', texto: 'Todas las áreas (una hoja por área)' },
    { valor: 'persona', texto: 'Por persona (qué hace cada una)' },
  ];

  function alImprimir() {
    const o = { sinAlias: true };
    const deAreas = (que === 'vista' && vista ? [vista] : areas).map((a) => tablaPorArea(estado, lunes, a.id, 'diasEnColumnas', o));
    const tablas = que === 'persona' ? [tablaPorPersona(estado, lunes, o)] : deAreas;
    const poner = clave && mostrar ? conNombres : (t: string) => t;
    imprimirTablas(tablas.map((t) => ({ titulo: t.titulo, filas: t.filas.map((f) => f.map(poner)) })), imprimir);
  }

  return (
    <div class="copiar-excel">
      <button type="button" class="boton" aria-expanded={abierto} aria-controls="panel-imprimir" onClick={() => setAbierto(!abierto)}>
        <IconoImprimir /> Imprimir
      </button>
      {abierto && (
        <section id="panel-imprimir" class="panel" aria-label="Imprimir" style={{ marginTop: '8px' }}>
          <fieldset class="campo">
            <legend>Qué quieres imprimir</legend>
            {opciones.map((o) => (
              <div class="casilla" key={o.valor}>
                <input type="radio" id={`imprimir-${o.valor}`} name="imprimir-que" checked={que === o.valor} onChange={() => setQue(o.valor)} />
                <label for={`imprimir-${o.valor}`}>{o.texto}</label>
              </div>
            ))}
          </fieldset>
          <p class="ayuda">
            Sale en A4 apaisado{clave ? (mostrar ? ', con los nombres' : ', con los códigos') : ''}. En la ventana de imprimir también puedes guardarlo como PDF.
          </p>
          {vacia && <p class="ayuda">Esta semana todavía está vacía.</p>}
          <button type="button" class="boton primario" disabled={vacia} onClick={alImprimir}>
            Imprimir o guardar PDF
          </button>
        </section>
      )}
    </div>
  );
}
