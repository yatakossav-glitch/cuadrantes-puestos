/** Mover una asignación a otro hueco de la misma semana, o intercambiarla con quien lo ocupe. Función pura. */
import type { AsignacionPuesto, EstadoApp, FechaISO, Id } from '../modelo/tipos';
import { asignar, claveDeAsignacion, claveHueco, franjasAfectadas, quitar, type HuecoEditable } from './cuadrante';

export type ResultadoMover = { ok: true; estado: EstadoApp; intercambio: Id | null } | { ok: false; error: string };

interface Lado {
  /** Huecos que cambian: los del bloque que tenga la misma persona que el hueco elegido (o vacíos, si lo está). */
  huecos: HuecoEditable[];
  asignaciones: AsignacionPuesto[];
  personaId: Id | null;
}

function ladoDe(estado: EstadoApp, lunes: FechaISO, h: HuecoEditable): Lado | null {
  const puesto = estado.puestos.find((p) => p.id === h.puestoId);
  if (!puesto) return null;
  const porClave = new Map<string, AsignacionPuesto>();
  for (const a of estado.cuadrantes[lunes]?.asignaciones ?? []) if (a.tipo === 'puesto') porClave.set(claveDeAsignacion(a), a);
  const personaId = porClave.get(claveHueco(h))?.personaId ?? null;
  const huecos = franjasAfectadas(puesto, h.fecha, h.franjaId, true)
    .map((f) => ({ ...h, franjaId: f.id }))
    .filter((x) => (porClave.get(claveHueco(x))?.personaId ?? null) === personaId);
  if (huecos.length === 0) return null;
  return { huecos, personaId, asignaciones: huecos.flatMap((x) => porClave.get(claveHueco(x)) ?? []) };
}

/**
 * Lleva a la persona de `origen` a `destino`. Si el destino está ocupado, su persona pasa al origen.
 * Los bloques se mueven enteros. No toca nada que tenga candado.
 */
export function mover(estado: EstadoApp, lunes: FechaISO, origen: HuecoEditable, destino: HuecoEditable): ResultadoMover {
  const a = ladoDe(estado, lunes, origen);
  const b = ladoDe(estado, lunes, destino);
  if (!a || !b || a.personaId === null) return { ok: false, error: 'No hay ninguna asignación que mover.' };
  if (a.personaId === b.personaId) return { ok: false, error: 'Es la misma persona: no hay nada que cambiar.' };
  if ([...a.asignaciones, ...b.asignaciones].some((x) => x.bloqueada)) {
    return { ok: false, error: 'Una de las dos asignaciones tiene candado: desbloquéala para moverla.' };
  }
  let nuevo = quitar(estado, lunes, [...a.asignaciones, ...b.asignaciones].map((x) => x.id));
  for (const h of b.huecos) nuevo = asignar(nuevo, lunes, h, a.personaId, { todoElBloque: false });
  if (b.personaId !== null) for (const h of a.huecos) nuevo = asignar(nuevo, lunes, h, b.personaId, { todoElBloque: false });
  return { ok: true, estado: nuevo, intercambio: b.personaId };
}
