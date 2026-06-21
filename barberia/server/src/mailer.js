// mailer.js
// Envía notificaciones por email al peluquero cuando se crea/cancela un turno.
// Si no hay credenciales SMTP configuradas en .env, cae en "modo simulado":
// no falla la reserva, solo deja constancia en consola y en un log interno,
// para que la demo funcione sin necesidad de credenciales reales.

const nodemailer = require("nodemailer");

let transporter = null;
let modoSimulado = true;

function initTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    modoSimulado = false;
    console.log("[mailer] SMTP configurado. Envío real de emails activado.");
  } else {
    console.log(
      "[mailer] No hay credenciales SMTP en .env. Modo simulado activo: " +
        "los emails se mostrarán en consola y quedarán en notifications_log."
    );
  }
}

initTransporter();

const logged = [];

async function notificarBarbero({ barberoEmail, asunto, html, texto }) {
  const entry = {
    fecha: new Date().toISOString(),
    para: barberoEmail,
    asunto,
    texto,
    enviado: false,
    simulado: modoSimulado,
  };

  if (modoSimulado || !transporter) {
    console.log("──────── EMAIL SIMULADO ────────");
    console.log("Para:", barberoEmail);
    console.log("Asunto:", asunto);
    console.log(texto);
    console.log("─────────────────────────────────");
    entry.enviado = true; // simulado pero "exitoso" para no romper el flujo
    logged.push(entry);
    return { ok: true, simulado: true };
  }

  try {
    await transporter.sendMail({
      from: `"Cuchilla & Oficio" <${process.env.SMTP_USER}>`,
      to: barberoEmail,
      subject: asunto,
      text: texto,
      html,
    });
    entry.enviado = true;
    logged.push(entry);
    return { ok: true, simulado: false };
  } catch (err) {
    console.error("[mailer] Error enviando email:", err.message);
    entry.enviado = false;
    entry.error = err.message;
    logged.push(entry);
    return { ok: false, error: err.message };
  }
}

function getLog() {
  return logged.slice(-50).reverse();
}

module.exports = { notificarBarbero, getLog };
