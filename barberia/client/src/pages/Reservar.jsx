// pages/Reservar.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import SelectorFecha from "../components/SelectorFecha";
import { formatearFechaISO, formatearFechaLegible } from "../utils/fecha";

export default function Reservar() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [servicios, setServicios] = useState([]);
  const [servicioId, setServicioId] = useState("");
  const [fecha, setFecha] = useState(formatearFechaISO(new Date()));
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [horaSeleccionada, setHoraSeleccionada] = useState(null);
  const [notas, setNotas] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState(null);

  useEffect(() => {
    api
      .servicios()
      .then((data) => {
        setServicios(data.servicios);
        if (data.servicios.length > 0) setServicioId(data.servicios[0].id);
      })
      .catch(() => setError("No se pudieron cargar los servicios."));
  }, []);

  useEffect(() => {
    let cancelado = false;
    api
      .disponibilidad(fecha)
      .then((data) => {
        if (cancelado) return;
        setDisponibilidad(data);
        setHoraSeleccionada(null);
        setError("");
      })
      .catch(() => {
        if (cancelado) return;
        setError("No se pudo cargar la disponibilidad de ese día.");
        setDisponibilidad({ fecha, abierto: false, slots: [] });
      });
    return () => {
      cancelado = true;
    };
  }, [fecha]);

  // "Cargando" se deriva: si lo que tenemos en disponibilidad no corresponde
  // a la fecha seleccionada actualmente, significa que la petición está en curso.
  const cargandoSlots = disponibilidad?.fecha !== fecha;

  async function handleConfirmar() {
    if (!servicioId || !horaSeleccionada) return;
    setEnviando(true);
    setError("");
    try {
      const data = await api.crearTurno({ fecha, hora: horaSeleccionada, servicioId, notas }, token);
      setExito(data.turno);
    } catch (err) {
      setError(err.message);
      // refrescamos disponibilidad porque puede que alguien más tomó ese horario
      api.disponibilidad(fecha).then(setDisponibilidad).catch(() => {});
      setHoraSeleccionada(null);
    } finally {
      setEnviando(false);
    }
  }

  const servicioElegido = servicios.find((s) => s.id === servicioId);

  if (exito) {
    const fechaLegible = formatearFechaLegible(exito.fecha);

    return (
      <main className="seccion">
        <div className="contenedor confirmacion">
          <div className="tarjeta confirmacion__tarjeta">
            <p className="eyebrow">Turno confirmado</p>
            <h1 className="confirmacion__titulo">¡Listo, {exito.clienteNombre.split(" ")[0]}!</h1>
            <p className="confirmacion__detalle">
              Tu turno de <strong>{exito.servicioNombre}</strong> quedó reservado para el{" "}
              <strong>{fechaLegible}</strong> a las <strong>{exito.hora}</strong>.
            </p>
            <p className="exito-msg">
              Le avisamos a Don Mauricio por email — ya tiene tu turno en su agenda.
            </p>
            <div className="confirmacion__acciones">
              <button className="boton" onClick={() => navigate("/mis-turnos")}>
                Ver mis turnos
              </button>
              <button
                className="boton boton--fantasma"
                onClick={() => {
                  setExito(null);
                  setNotas("");
                }}
              >
                Reservar otro turno
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="seccion">
      <div className="contenedor">
        <p className="eyebrow">Reservar</p>
        <h1 className="seccion__titulo">Elige tu turno</h1>

        <div className="reserva-grid">
          {/* Columna izquierda: formulario de elección */}
          <div className="reserva-form">
            <div className="campo-bloque">
              <span className="campo-bloque__label">1. Servicio</span>
              <div className="servicio-opciones">
                {servicios.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    className={`servicio-opcion ${
                      servicioId === s.id ? "servicio-opcion--activo" : ""
                    }`}
                    onClick={() => setServicioId(s.id)}
                  >
                    <span className="servicio-opcion__nombre">{s.nombre}</span>
                    <span className="servicio-opcion__meta">
                      {s.duracionMin} min · ${s.precio.toLocaleString("es-CO")}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="campo-bloque">
              <span className="campo-bloque__label">2. Día</span>
              <SelectorFecha fechaSeleccionada={fecha} onSeleccionar={setFecha} />
            </div>

            <div className="campo-bloque">
              <span className="campo-bloque__label">3. Hora</span>

              {cargandoSlots && <p className="reserva-aviso">Cargando horarios…</p>}

              {!cargandoSlots && disponibilidad && !disponibilidad.abierto && !error && (
                <p className="reserva-aviso">Cerrado ese día. Elige otra fecha.</p>
              )}

              {!cargandoSlots && disponibilidad && disponibilidad.abierto && (
                <div className="horas-grid">
                  {disponibilidad.slots.map((slot) => {
                    const deshabilitado = slot.estado !== "libre";
                    const activo = horaSeleccionada === slot.hora;
                    return (
                      <button
                        type="button"
                        key={slot.hora}
                        disabled={deshabilitado}
                        className={`hora-chip ${activo ? "hora-chip--activo" : ""} ${
                          deshabilitado ? "hora-chip--deshabilitado" : ""
                        }`}
                        onClick={() => setHoraSeleccionada(slot.hora)}
                      >
                        {slot.hora}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="campo-bloque">
              <span className="campo-bloque__label">4. Notas (opcional)</span>
              <textarea
                rows={3}
                placeholder="Ej: prefiero el corte degradado bajo, como la última vez"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
              />
            </div>

            {error && <p className="error-msg">{error}</p>}
          </div>

          {/* Columna derecha: resumen */}
          <aside className="tarjeta reserva-resumen">
            <h3>Resumen</h3>
            <dl className="resumen-lista">
              <div>
                <dt>Servicio</dt>
                <dd>{servicioElegido ? servicioElegido.nombre : "—"}</dd>
              </div>
              <div>
                <dt>Fecha</dt>
                <dd>{formatearFechaLegible(fecha)}</dd>
              </div>
              <div>
                <dt>Hora</dt>
                <dd>{horaSeleccionada || "Selecciona una hora"}</dd>
              </div>
              <div>
                <dt>Precio</dt>
                <dd>
                  {servicioElegido ? `$${servicioElegido.precio.toLocaleString("es-CO")}` : "—"}
                </dd>
              </div>
            </dl>

            <button
              className="boton boton--bloque"
              disabled={!horaSeleccionada || !servicioId || enviando}
              onClick={handleConfirmar}
            >
              {enviando ? "Reservando…" : "Confirmar turno"}
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
