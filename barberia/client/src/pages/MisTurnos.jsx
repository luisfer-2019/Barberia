// pages/MisTurnos.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import { yaPaso, formatearFechaLegible } from "../utils/fecha";

export default function MisTurnos() {
  const { token } = useAuth();
  const [turnos, setTurnos] = useState(null);
  const [error, setError] = useState("");
  const [cancelandoId, setCancelandoId] = useState(null);

  function cargar() {
    api
      .misTurnos(token)
      .then((data) => setTurnos(data.turnos))
      .catch(() => setError("No se pudieron cargar tus turnos."));
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCancelar(id) {
    setCancelandoId(id);
    setError("");
    try {
      await api.cancelarTurno(id, token);
      cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelandoId(null);
    }
  }

  if (turnos === null && !error) {
    return (
      <main className="seccion">
        <div className="contenedor">
          <p>Cargando tus turnos…</p>
        </div>
      </main>
    );
  }

  const proximos = (turnos || []).filter((t) => t.estado === "confirmado" && !yaPaso(t.fecha, t.hora));
  const pasados = (turnos || []).filter((t) => t.estado !== "confirmado" || yaPaso(t.fecha, t.hora));

  return (
    <main className="seccion">
      <div className="contenedor">
        <p className="eyebrow">Tu agenda</p>
        <h1 className="seccion__titulo">Mis turnos</h1>

        {error && <p className="error-msg" style={{ marginBottom: "1.5rem" }}>{error}</p>}

        {proximos.length === 0 && (
          <div className="tarjeta turnos-vacio">
            <p>Todavía no tienes turnos próximos agendados.</p>
            <Link to="/reservar" className="boton">
              Reservar un turno
            </Link>
          </div>
        )}

        {proximos.length > 0 && (
          <div className="turnos-lista">
            {proximos.map((t) => (
              <TurnoCard
                key={t.id}
                turno={t}
                onCancelar={() => handleCancelar(t.id)}
                cancelando={cancelandoId === t.id}
              />
            ))}
          </div>
        )}

        {pasados.length > 0 && (
          <>
            <h2 className="turnos-subtitulo">Historial</h2>
            <div className="turnos-lista turnos-lista--historial">
              {pasados.map((t) => (
                <TurnoCard key={t.id} turno={t} historial />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function TurnoCard({ turno, onCancelar, cancelando, historial }) {
  const fechaLegible = formatearFechaLegible(turno.fecha);

  const etiquetaEstado =
    turno.estado === "cancelado" ? "Cancelado" : historial ? "Realizado" : "Confirmado";

  return (
    <div className={`tarjeta turno-card ${historial ? "turno-card--historial" : ""}`}>
      <div className="turno-card__info">
        <span className={`turno-card__estado turno-card__estado--${turno.estado}`}>
          {etiquetaEstado}
        </span>
        <h3 className="turno-card__servicio">{turno.servicioNombre}</h3>
        <p className="turno-card__fecha">
          {fechaLegible} · {turno.hora}
        </p>
        {turno.notas && <p className="turno-card__notas">"{turno.notas}"</p>}
      </div>
      {!historial && (
        <button className="boton boton--fantasma" disabled={cancelando} onClick={onCancelar}>
          {cancelando ? "Cancelando…" : "Cancelar"}
        </button>
      )}
    </div>
  );
}
