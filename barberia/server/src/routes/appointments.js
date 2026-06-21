// routes/appointments.js
const express = require("express");
const { readData, writeData } = require("../db");
const { slotsDelDia, esPasado } = require("../availability");
const { notificarBarbero } = require("../mailer");
const { authMiddleware } = require("./auth");

const router = express.Router();

// GET /api/turnos/disponibilidad?fecha=YYYY-MM-DD
// Devuelve todos los slots del día con su estado (libre/ocupado/pasado).
router.get("/disponibilidad", (req, res) => {
  const { fecha } = req.query;
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return res.status(400).json({ error: "Debes indicar una fecha válida (YYYY-MM-DD)." });
  }

  const slots = slotsDelDia(fecha);
  if (slots.length === 0) {
    return res.json({ fecha, abierto: false, slots: [] });
  }

  const data = readData();
  const ocupados = new Set(
    data.appointments
      .filter((a) => a.fecha === fecha && a.estado !== "cancelado")
      .map((a) => a.hora)
  );

  const resultado = slots.map((hora) => ({
    hora,
    estado: esPasado(fecha, hora) ? "pasado" : ocupados.has(hora) ? "ocupado" : "libre",
  }));

  res.json({ fecha, abierto: true, slots: resultado });
});

// GET /api/turnos/mis-turnos — requiere sesión
router.get("/mis-turnos", authMiddleware, (req, res) => {
  const data = readData();
  const turnos = data.appointments
    .filter((a) => a.userId === req.user.id)
    .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`));
  res.json({ turnos });
});

// POST /api/turnos — requiere sesión. Crea un turno y notifica al barbero.
router.post("/", authMiddleware, async (req, res) => {
  const { fecha, hora, servicioId, notas } = req.body || {};

  if (!fecha || !hora || !servicioId) {
    return res.status(400).json({ error: "Faltan datos: fecha, hora y servicio son obligatorios." });
  }

  const slotsValidos = slotsDelDia(fecha);
  if (!slotsValidos.includes(hora)) {
    return res.status(400).json({ error: "Ese horario no es válido o la barbería está cerrada ese día." });
  }

  if (esPasado(fecha, hora)) {
    return res.status(400).json({ error: "No puedes reservar un turno en el pasado." });
  }

  const data = readData();

  const servicio = data.services.find((s) => s.id === servicioId);
  if (!servicio) {
    return res.status(400).json({ error: "El servicio seleccionado no existe." });
  }

  const ocupado = data.appointments.some(
    (a) => a.fecha === fecha && a.hora === hora && a.estado !== "cancelado"
  );
  if (ocupado) {
    return res.status(409).json({ error: "Ese horario ya fue reservado. Elige otro disponible." });
  }

  const usuario = data.users.find((u) => u.id === req.user.id);

  const turno = {
    id: "t_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    userId: req.user.id,
    clienteNombre: usuario?.nombre || "Cliente",
    clienteEmail: usuario?.email || "",
    clienteTelefono: usuario?.telefono || "",
    fecha,
    hora,
    servicioId: servicio.id,
    servicioNombre: servicio.nombre,
    precio: servicio.precio,
    notas: notas || "",
    estado: "confirmado",
    creadoEn: new Date().toISOString(),
  };

  data.appointments.push(turno);
  writeData(data);

  const fechaLegible = new Date(`${fecha}T00:00:00Z`).toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  await notificarBarbero({
    barberoEmail: data.barbero.email,
    asunto: `Nuevo turno: ${turno.clienteNombre} — ${fechaLegible} ${hora}`,
    texto:
      `Tienes un nuevo turno reservado.\n\n` +
      `Cliente: ${turno.clienteNombre}\n` +
      `Email: ${turno.clienteEmail}\n` +
      `Teléfono: ${turno.clienteTelefono || "no indicado"}\n` +
      `Servicio: ${turno.servicioNombre} (${servicio.duracionMin} min)\n` +
      `Fecha: ${fechaLegible}\n` +
      `Hora: ${hora}\n` +
      (turno.notas ? `Notas: ${turno.notas}\n` : ""),
    html:
      `<h2>Nuevo turno reservado</h2>` +
      `<p><b>Cliente:</b> ${turno.clienteNombre}<br/>` +
      `<b>Email:</b> ${turno.clienteEmail}<br/>` +
      `<b>Teléfono:</b> ${turno.clienteTelefono || "no indicado"}<br/>` +
      `<b>Servicio:</b> ${turno.servicioNombre} (${servicio.duracionMin} min)<br/>` +
      `<b>Fecha:</b> ${fechaLegible}<br/>` +
      `<b>Hora:</b> ${hora}</p>` +
      (turno.notas ? `<p><b>Notas:</b> ${turno.notas}</p>` : ""),
  });

  res.status(201).json({ turno });
});

// PATCH /api/turnos/:id/cancelar — requiere sesión, solo el dueño puede cancelar
router.patch("/:id/cancelar", authMiddleware, (req, res) => {
  const data = readData();
  const turno = data.appointments.find((a) => a.id === req.params.id);

  if (!turno) {
    return res.status(404).json({ error: "Turno no encontrado." });
  }
  if (turno.userId !== req.user.id) {
    return res.status(403).json({ error: "No puedes cancelar un turno que no es tuyo." });
  }
  if (turno.estado === "cancelado") {
    return res.status(400).json({ error: "Ese turno ya estaba cancelado." });
  }

  turno.estado = "cancelado";
  turno.canceladoEn = new Date().toISOString();
  writeData(data);

  res.json({ turno });
});

// GET /api/turnos/servicios — catálogo de servicios (público)
router.get("/servicios", (req, res) => {
  const data = readData();
  res.json({ servicios: data.services });
});

module.exports = router;
