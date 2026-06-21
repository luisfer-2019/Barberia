// routes/barbero.js
// Endpoints de solo lectura para el panel del peluquero.
// En esta demo no tienen autenticación propia (no se pidió rol de barbero),
// pero quedan separados del resto de la API para facilitar añadir auth después.

const express = require("express");
const { readData } = require("../db");
const { getLog } = require("../mailer");

const router = express.Router();

router.get("/agenda", (req, res) => {
  const data = readData();
  const turnos = data.appointments
    .filter((a) => a.estado !== "cancelado")
    .sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`));
  res.json({ barbero: data.barbero, turnos });
});

router.get("/notificaciones", (req, res) => {
  res.json({ notificaciones: getLog() });
});

module.exports = router;
