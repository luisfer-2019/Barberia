// utils/fecha.js

export function formatearFechaISO(date) {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// La barbería opera en hora de Colombia (America/Bogota, UTC-5 fijo, sin
// horario de verano). Anclamos los cálculos a esa zona explícitamente para
// que el resultado no dependa de la timezone configurada en el dispositivo
// del usuario.
const OFFSET_BOGOTA_HORAS = -5;

// Dado fecha "YYYY-MM-DD" y hora "HH:MM" (en hora de Bogotá), devuelve el
// instante UTC real que representan.
export function fechaHoraBogotaAUtc(fechaISO, horaHHMM = "00:00") {
  const comoSiFueraUTC = new Date(`${fechaISO}T${horaHHMM}:00Z`);
  return new Date(comoSiFueraUTC.getTime() - OFFSET_BOGOTA_HORAS * 60 * 60 * 1000);
}

// ¿Ese turno (fecha + hora en Bogotá) ya pasó respecto al instante actual?
export function yaPaso(fechaISO, horaHHMM) {
  return fechaHoraBogotaAUtc(fechaISO, horaHHMM).getTime() < Date.now();
}

// Formatea fecha+hora (en Bogotá) como texto legible en español,
// sin depender de la timezone del navegador.
export function formatearFechaLegible(fechaISO) {
  return new Date(`${fechaISO}T00:00:00Z`).toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}
