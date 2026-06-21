// components/SelectorFecha.jsx
import { formatearFechaISO } from "../utils/fecha";

const DIAS_A_MOSTRAR = 14;

export default function SelectorFecha({ fechaSeleccionada, onSeleccionar }) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const dias = Array.from({ length: DIAS_A_MOSTRAR }, (_, i) => {
    const d = new Date(hoy);
    d.setDate(hoy.getDate() + i);
    return d;
  });

  return (
    <div className="selector-fecha" role="tablist" aria-label="Seleccionar fecha">
      {dias.map((d) => {
        const iso = formatearFechaISO(d);
        const activo = iso === fechaSeleccionada;
        const esDomingo = d.getDay() === 0;
        const nombreDia = d.toLocaleDateString("es-CO", { weekday: "short" });
        const numeroDia = d.getDate();

        return (
          <button
            key={iso}
            type="button"
            role="tab"
            aria-selected={activo}
            disabled={esDomingo}
            className={`dia-chip ${activo ? "dia-chip--activo" : ""} ${
              esDomingo ? "dia-chip--cerrado" : ""
            }`}
            onClick={() => onSeleccionar(iso)}
            title={esDomingo ? "Cerrado los domingos" : undefined}
          >
            <span className="dia-chip__nombre">{nombreDia}</span>
            <span className="dia-chip__numero">{numeroDia}</span>
          </button>
        );
      })}
    </div>
  );
}
