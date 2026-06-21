// components/RutaProtegida.jsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RutaProtegida({ children }) {
  const { autenticado, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return <div className="pantalla-carga">Cargando…</div>;
  }

  if (!autenticado) {
    return <Navigate to="/login" state={{ desde: location.pathname }} replace />;
  }

  return children;
}
