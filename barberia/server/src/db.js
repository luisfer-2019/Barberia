// db.js
// Pequeña capa de persistencia basada en un archivo JSON.
// Para esta demo reemplaza a una base de datos real (SQLite/Postgres),
// pero la interfaz (getAll, insert, update, etc.) está pensada para
// poder migrar a un ORM real sin tocar el resto del backend.

const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "..", "data", "db.json");

function defaultData() {
  return {
    users: [],
    appointments: [],
    services: [
      { id: "corte", nombre: "Corte clásico", duracionMin: 30, precio: 25000 },
      { id: "corte-barba", nombre: "Corte + Barba", duracionMin: 45, precio: 38000 },
      { id: "barba", nombre: "Arreglo de barba", duracionMin: 20, precio: 18000 },
      { id: "afeitado", nombre: "Afeitado clásico a navaja", duracionMin: 30, precio: 30000 },
    ],
    barbero: {
      nombre: "Don Mauricio",
      email: "mauricio.barberia.demo@gmail.com",
    },
  };
}

function ensureFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData(), null, 2));
  }
}

function readData() {
  ensureFile();
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    const fresh = defaultData();
    writeData(fresh);
    return fresh;
  }
}

function writeData(data) {
  const tmpFile = DATA_FILE + ".tmp";
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2));
  fs.renameSync(tmpFile, DATA_FILE);
}

module.exports = { readData, writeData };
