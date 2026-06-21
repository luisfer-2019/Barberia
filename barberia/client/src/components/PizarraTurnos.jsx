// components/PizarraTurnos.jsx
// Ilustración "signature" del hero: simula la pizarra física de turnos
// colgada en la pared de la barbería, mostrando franjas horarias.
// No es decorativa al azar: refleja conceptualmente la disponibilidad real.

const FRANJAS_DEMO = [
  { hora: "09:00", estado: "ocupado" },
  { hora: "09:30", estado: "ocupado" },
  { hora: "10:00", estado: "libre" },
  { hora: "10:30", estado: "libre" },
  { hora: "11:00", estado: "ocupado" },
  { hora: "11:30", estado: "libre" },
  { hora: "12:00", estado: "libre" },
  { hora: "16:00", estado: "ocupado" },
  { hora: "16:30", estado: "libre" },
  { hora: "17:00", estado: "libre" },
];

export default function PizarraTurnos() {
  return (
    <svg
      viewBox="0 0 420 460"
      className="pizarra-svg"
      role="img"
      aria-label="Pizarra ilustrativa de turnos del día con horarios libres y ocupados"
    >
      {/* clavo y cuerda de la que cuelga */}
      <circle cx="210" cy="14" r="5" fill="var(--linea-fuerte)" />
      <line x1="210" y1="19" x2="210" y2="40" stroke="var(--linea-fuerte)" strokeWidth="2" />

      {/* tablero */}
      <rect
        x="20"
        y="40"
        width="380"
        height="400"
        rx="6"
        fill="var(--verde-botella)"
        stroke="var(--cobre)"
        strokeWidth="3"
      />
      <rect
        x="32"
        y="52"
        width="356"
        height="376"
        rx="3"
        fill="none"
        stroke="rgba(237,230,214,0.18)"
        strokeWidth="1"
      />

      {/* encabezado tipo tiza */}
      <text
        x="210"
        y="92"
        textAnchor="middle"
        fontFamily="'Oswald', sans-serif"
        fontSize="26"
        fontWeight="600"
        letterSpacing="2"
        fill="var(--hueso-puro)"
      >
        TURNOS DE HOY
      </text>
      <line x1="60" y1="108" x2="360" y2="108" stroke="rgba(237,230,214,0.3)" strokeWidth="1" />

      {/* filas de horarios */}
      {FRANJAS_DEMO.map((franja, i) => {
        const y = 138 + i * 29;
        const ocupado = franja.estado === "ocupado";
        return (
          <g key={franja.hora}>
            <text
              x="58"
              y={y}
              fontFamily="'JetBrains Mono', monospace"
              fontSize="15"
              fill="var(--hueso)"
            >
              {franja.hora}
            </text>
            <rect
              x="120"
              y={y - 14}
              width="240"
              height="20"
              rx="2"
              fill={ocupado ? "rgba(181,101,29,0.25)" : "rgba(237,230,214,0.08)"}
              stroke={ocupado ? "var(--cobre)" : "rgba(237,230,214,0.25)"}
              strokeWidth="1"
              strokeDasharray={ocupado ? "0" : "3 3"}
            />
            <text
              x="240"
              y={y}
              textAnchor="middle"
              fontFamily="'JetBrains Mono', monospace"
              fontSize="11"
              letterSpacing="1.5"
              fill={ocupado ? "var(--cobre-claro)" : "rgba(237,230,214,0.55)"}
            >
              {ocupado ? "OCUPADO" : "DISPONIBLE"}
            </text>
          </g>
        );
      })}

      {/* tiza apoyada */}
      <rect x="330" y="404" width="46" height="9" rx="4" fill="var(--hueso-puro)" opacity="0.85" />
    </svg>
  );
}
