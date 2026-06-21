// pages/PanelBarbero.jsx
import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function PanelBarbero() {
  const [agenda, setAgenda] = useState(null);
  const [notis, setNotis] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.agendaBarbero(), api.notificacionesBarbero()])
      .then(([a, n]) => {
        setAgenda(a);
        setNotis(n.notificaciones);
      })
      .catch(() => setError("No se pudo cargar el panel."));
  }, []);

  return (
    <main className="seccion">
      <div className="contenedor">
        <p className="eyebrow">Panel interno</p>
        <h1 className="seccion__titulo">
          Agenda de {agenda?.barbero?.nombre || "el barbero"}
        </h1>
        <p className="reserva-aviso" style={{ marginBottom: "2rem" }}>
          Vista de demostración: así ve el barbero los turnos que se reservan y las
          notificaciones por email que se generan automáticamente.
        </p>

        {error && <p className="error-msg">{error}</p>}

        <div className="panel-grid">
          <div>
            <h2 className="turnos-subtitulo">Próximos turnos</h2>
            {agenda && agenda.turnos.length === 0 && <p>Aún no hay turnos reservados.</p>}
            <div className="turnos-lista">
              {agenda?.turnos.map((t) => (
                <div className="tarjeta turno-card" key={t.id}>
                  <div className="turno-card__info">
                    <span className="turno-card__estado turno-card__estado--confirmado">
                      {t.fecha} · {t.hora}
                    </span>
                    <h3 className="turno-card__servicio">{t.servicioNombre}</h3>
                    <p className="turno-card__fecha">
                      {t.clienteNombre} — {t.clienteEmail}
                      {t.clienteTelefono ? ` · ${t.clienteTelefono}` : ""}
                    </p>
                    {t.notas && <p className="turno-card__notas">"{t.notas}"</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="turnos-subtitulo">Notificaciones enviadas</h2>
            {notis.length === 0 && <p>Todavía no se ha generado ninguna notificación.</p>}
            <div className="notis-lista">
              {notis.map((n, i) => (
                <div className="tarjeta noti-card" key={i}>
                  <p className="eyebrow">{new Date(n.fecha).toLocaleString("es-CO")}</p>
                  <p className="noti-card__asunto">{n.asunto}</p>
                  <p className="noti-card__meta">
                    Para: {n.para} {n.simulado ? "· (modo demo, no enviado realmente)" : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
