import { useMemo, useRef, useState } from 'preact/hooks';
import { leerClaveDeFilas, leerClaveDeTexto, type LecturaClave } from '../../clave/clave';
import { ErrorExcel, leerHojas, traducirExcel } from '../../clave/excel';
import type { EstadoApp } from '../../modelo/tipos';
import { conNombres, nombreDe, olvidarClave, recordarClave, usarClave, usarNuevaClave } from '../claveLocal';
import { IconoExportar, IconoUsuarios } from '../iconos';

type Mensaje = { tipo: 'ok' | 'error' | 'aviso'; texto: string; lista?: string[] };

const MAX_ARCHIVO = 20 * 1024 * 1024;
const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

async function bytesDe(archivo: File): Promise<Uint8Array<ArrayBuffer>> {
  if (archivo.size > MAX_ARCHIVO) throw new ErrorExcel('El archivo es demasiado grande.');
  return new Uint8Array(await archivo.arrayBuffer());
}

async function leerArchivoClave(archivo: File): Promise<LecturaClave> {
  const datos = await bytesDe(archivo);
  if (/\.(csv|txt|tsv)$/i.test(archivo.name)) return leerClaveDeTexto(new TextDecoder().decode(datos));
  let ultimo: LecturaClave = { ok: false, error: 'El Excel está vacío.' };
  for (const filas of await leerHojas(datos)) {
    ultimo = leerClaveDeFilas(filas);
    if (ultimo.ok) return ultimo;
  }
  return ultimo;
}

function descargar(datos: Uint8Array<ArrayBuffer>, nombre: string): void {
  const url = URL.createObjectURL(new Blob([datos], { type: TIPO_XLSX }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

const textoError = (e: unknown): string => (e instanceof ErrorExcel ? e.message : 'No se ha podido leer el archivo.');
const personas = (n: number): string => (n === 1 ? '1 persona' : `${n} personas`);

function Aviso({ m }: { m: Mensaje | null }) {
  if (!m) return null;
  return (
    <div class={`mensaje ${m.tipo}`} role={m.tipo === 'error' ? 'alert' : 'status'}>
      {m.texto}
      {m.lista && m.lista.length > 0 && <ul>{m.lista.map((l) => <li key={l}>{l}</li>)}</ul>}
    </div>
  );
}

/** Tarjeta «Nombres de la plantilla»: carga la clave privada en este dispositivo y traduce Excels. */
export function Clave({ estado }: { estado: EstadoApp }) {
  const { clave, recordada } = usarClave();
  const [recordar, setRecordar] = useState(false);
  const [pegado, setPegado] = useState('');
  const [msg, setMsg] = useState<Mensaje | null>(null);
  const [msgExcel, setMsgExcel] = useState<Mensaje | null>(null);
  const archivo = useRef<HTMLInputElement>(null);
  const sinNombre = useMemo(
    () => (clave ? estado.personas.filter((p) => p.activa && nombreDe(p.codigo) === null).map((p) => p.codigo) : []),
    [clave, estado.personas],
  );

  function aplicar(r: LecturaClave) {
    if (!r.ok) {
      setMsg({ tipo: 'error', texto: r.error });
      return;
    }
    const guardada = usarNuevaClave(r.clave, clave ? recordada : recordar);
    setPegado('');
    setMsg({
      tipo: guardada && r.avisos.length === 0 ? 'ok' : 'aviso',
      texto: `Clave cargada: ${personas(r.clave.entradas.length)}.`,
      lista: guardada ? r.avisos : [...r.avisos, 'Este navegador no deja recordarla: tendrás que cargarla otra vez al abrir la app.'],
    });
  }

  async function elegirClave(input: HTMLInputElement) {
    const f = input.files?.[0];
    if (!f) return;
    try {
      aplicar(await leerArchivoClave(f));
    } catch (e) {
      setMsg({ tipo: 'error', texto: textoError(e) });
    }
    input.value = '';
  }

  async function elegirExcel(input: HTMLInputElement) {
    const f = input.files?.[0];
    if (!f) return;
    try {
      const r = await traducirExcel(await bytesDe(f), conNombres);
      if (r.cambios === 0) setMsgExcel({ tipo: 'aviso', texto: 'Ese Excel no contiene ningún código de tu clave.' });
      else {
        descargar(r.datos, `${f.name.replace(/\.xlsx$/i, '').replace(/_?PSEUDONIMIZADO/i, '')}_CON_NOMBRES.xlsx`);
        setMsgExcel({ tipo: 'ok', texto: `Listo: ${r.cambios === 1 ? '1 texto cambiado' : `${r.cambios} textos cambiados`}. Se ha descargado con los nombres; no lo compartas con una IA.` });
      }
    } catch (e) {
      setMsgExcel({ tipo: 'error', texto: textoError(e) });
    }
    input.value = '';
  }

  return (
    <section class="tarjeta" aria-labelledby="titulo-clave">
      <h3 id="titulo-clave">
        <IconoUsuarios /> Nombres de la plantilla (tu clave privada)
      </h3>
      <p class="ayuda">
        Elige el Excel con los códigos y los nombres para ver nombres en vez de códigos. Se lee aquí mismo: no se envía a ningún sitio, y ni los
        datos de la app ni las copias de seguridad la incluyen.
      </p>
      {clave && (
        <p>
          <strong>{personas(clave.entradas.length)} en la clave.</strong>{' '}
          {recordada ? 'Se recuerda en este dispositivo.' : 'Se olvidará al cerrar o recargar esta página.'}
        </p>
      )}
      {clave && sinNombre.length > 0 && (
        <p class="ayuda">
          Sin nombre en la clave: {sinNombre.slice(0, 12).join(', ')}
          {sinNombre.length > 12 ? `… (${sinNombre.length} en total)` : ''}
        </p>
      )}
      <label class="casilla">
        <input
          type="checkbox"
          id="clave-recordar"
          checked={clave ? recordada : recordar}
          onChange={(e) => {
            const v = e.currentTarget.checked;
            setRecordar(v);
            if (clave && !recordarClave(v)) setMsg({ tipo: 'aviso', texto: 'Este navegador no deja recordar la clave.' });
          }}
        />
        <span>Recordar la clave en este dispositivo (solo si es tuyo, no en un ordenador compartido)</span>
      </label>
      <label class="campo">
        <span>{clave ? 'Cambiar la clave por otro archivo' : 'Archivo de la clave (.xlsx o .csv)'}</span>
        <input ref={archivo} type="file" id="clave-archivo" accept=".xlsx,.csv,.tsv,.txt" onChange={(e) => void elegirClave(e.currentTarget)} />
      </label>
      <details>
        <summary>O pegar la tabla</summary>
        <label class="campo">
          <span>Códigos y nombres copiados de Excel</span>
          <textarea id="clave-pegada" rows={4} value={pegado} onInput={(e) => setPegado(e.currentTarget.value)} />
        </label>
        <button type="button" class="boton" disabled={pegado.trim() === ''} onClick={() => aplicar(leerClaveDeTexto(pegado))}>
          Usar esta tabla
        </button>
      </details>
      <Aviso m={msg} />
      {clave && (
        <>
          <label class="campo">
            <span>
              <IconoExportar /> Poner nombres a un Excel con códigos
            </span>
            <input type="file" id="clave-excel" accept=".xlsx" onChange={(e) => void elegirExcel(e.currentTarget)} />
          </label>
          <Aviso m={msgExcel} />
          <div class="fila">
            <button
              type="button"
              class="boton"
              onClick={() => {
                olvidarClave();
                setRecordar(false);
                setMsgExcel(null);
                setMsg({ tipo: 'ok', texto: 'Clave borrada de este dispositivo. Tu archivo no se ha tocado.' });
              }}
            >
              Olvidar la clave
            </button>
          </div>
        </>
      )}
    </section>
  );
}
