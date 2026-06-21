// index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { router: authRouter } = require("./routes/auth");
const appointmentsRouter = require("./routes/appointments");
const barberoRouter = require("./routes/barbero");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/turnos", appointmentsRouter);
app.use("/api/barbero", barberoRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada." });
});

// Manejador de errores genérico, evita que un error inesperado tumbe el server
app.use((err, req, res, next) => {
  console.error("[error]", err);
  res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(PORT, () => {
  console.log(`Servidor de Cuchilla & Oficio escuchando en http://localhost:${PORT}`);
});
