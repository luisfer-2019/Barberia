// api/client.js
// Pequeño wrapper sobre fetch para centralizar base URL, headers y manejo de errores.

const BASE = "/api";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Verifica tu conexión.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // respuesta sin cuerpo, lo dejamos en null
  }

  if (!res.ok) {
    throw new Error(data?.error || "Ocurrió un error inesperado.");
  }

  return data;
}

export const api = {
  registro: (payload) => request("/auth/registro", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  disponibilidad: (fecha) => request(`/turnos/disponibilidad?fecha=${fecha}`),
  servicios: () => request("/turnos/servicios"),
  crearTurno: (payload, token) =>
    request("/turnos", { method: "POST", body: payload, token }),
  misTurnos: (token) => request("/turnos/mis-turnos", { token }),
  cancelarTurno: (id, token) =>
    request(`/turnos/${id}/cancelar`, { method: "PATCH", token }),
  agendaBarbero: () => request("/barbero/agenda"),
  notificacionesBarbero: () => request("/barbero/notificaciones"),
};
