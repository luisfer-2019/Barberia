// availability.js
// Reglas de horario de la barbería y generación de turnos disponibles.
//
// IMPORTANTE: la barbería opera en hora de Colombia (America/Bogota = UTC-5,
// sin horario de verano). El servidor puede correr en cualquier timezone
// (en producción suele ser UTC), así que TODOS los cálculos de "ahora" y
// "qué día de la semana es" se anclan explícitamente a UTC-5 para que el
// resultado sea siempre el mismo sin importar dónde corra el proceso.

const OFFSET_BOGOTA_HORAS = -5;

const HORARIO = {
  // 0 = domingo ... 6 = sábado
  1: { inicio: "09:00", fin: "19:00" }, // lunes
  2: { inicio: "09:00", fin: "19:00" },
  3: { inicio: "09:00", fin: "19:00" },
  4: { inicio: "09:00", fin: "19:00" },
  5: { inicio: "09:00", fin: "20:00" }, // viernes
  6: { inicio: "09:00", fin: "17:00" }, // sábado
  0: null, // domingo cerrado
};

const INTERVALO_MIN = 30; // granularidad de los turnos

function horaAMinutos(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function minutosAHora(min) {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

// Devuelve la fecha/hora actual "vista desde Bogotá" como objeto Date en UTC
// que representa el instante correcto, útil para comparar contra fechas ISO.
function ahoraEnBogota() {
  return new Date(Date.now() + OFFSET_BOGOTA_HORAS * 60 * 60 * 1000);
}

// Construye un Date a partir de fecha (YYYY-MM-DD) y hora (HH:MM) asumiendo
// que esa fecha/hora está en horario de Bogotá, devolviendo el instante UTC real.
function fechaHoraBogotaAUtc(fechaISO, horaHHMM = "00:00") {
  // Tratamos el string como si fuera UTC y luego restamos el offset de Bogotá
  // para obtener el instante UTC equivalente a esa hora local en Bogotá.
  const comoSiFueraUTC = new Date(`${fechaISO}T${horaHHMM}:00Z`);
  return new Date(comoSiFueraUTC.getTime() - OFFSET_BOGOTA_HORAS * 60 * 60 * 1000);
}

// Día de la semana (0-6) de una fecha ISO, en el calendario de Bogotá.
function diaDeLaSemanaBogota(fechaISO) {
  // No depende de horas, solo de la fecha calendario, así que es directo.
  const [y, m, d] = fechaISO.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

// Genera todos los slots posibles de un día (YYYY-MM-DD), sin filtrar ocupados.
function slotsDelDia(fechaISO) {
  const dia = diaDeLaSemanaBogota(fechaISO);
  const horario = HORARIO[dia];
  if (!horario) return [];

  const inicio = horaAMinutos(horario.inicio);
  const fin = horaAMinutos(horario.fin);
  const slots = [];
  for (let t = inicio; t + INTERVALO_MIN <= fin; t += INTERVALO_MIN) {
    slots.push(minutosAHora(t));
  }
  return slots;
}

// Determina si una fecha (YYYY-MM-DD) + hora (HH:MM), interpretadas en
// horario de Bogotá, ya pasaron respecto al instante actual real.
function esPasado(fechaISO, horaHHMM) {
  const instanteSlot = fechaHoraBogotaAUtc(fechaISO, horaHHMM);
  return instanteSlot.getTime() < Date.now();
}

module.exports = { slotsDelDia, esPasado, INTERVALO_MIN, HORARIO };
