// routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { readData, writeData } = require("../db");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "demo-secret-cuchilla-oficio";

function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post("/registro", async (req, res) => {
  const { nombre, email, telefono, password } = req.body || {};

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: "Faltan campos obligatorios: nombre, email y contraseña." });
  }
  if (!validarEmail(email)) {
    return res.status(400).json({ error: "El email no tiene un formato válido." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres." });
  }

  const data = readData();
  const existe = data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existe) {
    return res.status(409).json({ error: "Ya existe una cuenta registrada con ese email." });
  }

  const hash = await bcrypt.hash(password, 10);
  const nuevoUsuario = {
    id: "u_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    nombre,
    email: email.toLowerCase(),
    telefono: telefono || "",
    passwordHash: hash,
    creadoEn: new Date().toISOString(),
  };

  data.users.push(nuevoUsuario);
  writeData(data);

  const token = jwt.sign({ id: nuevoUsuario.id, email: nuevoUsuario.email }, JWT_SECRET, {
    expiresIn: "7d",
  });

  res.status(201).json({
    token,
    user: { id: nuevoUsuario.id, nombre: nuevoUsuario.nombre, email: nuevoUsuario.email },
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Debes ingresar email y contraseña." });
  }

  const data = readData();
  const usuario = data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!usuario) {
    return res.status(401).json({ error: "Email o contraseña incorrectos." });
  }

  const coincide = await bcrypt.compare(password, usuario.passwordHash);
  if (!coincide) {
    return res.status(401).json({ error: "Email o contraseña incorrectos." });
  }

  const token = jwt.sign({ id: usuario.id, email: usuario.email }, JWT_SECRET, {
    expiresIn: "7d",
  });

  res.json({
    token,
    user: { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
  });
});

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "No autenticado. Inicia sesión para continuar." });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: "Sesión inválida o expirada. Inicia sesión nuevamente." });
  }
}

module.exports = { router, authMiddleware };
