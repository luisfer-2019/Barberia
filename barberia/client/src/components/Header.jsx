// components/Header.jsx
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { autenticado, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="header">
      <div className="contenedor header__inner">
        <Link to="/" className="header__marca">
          <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true">
            <path d="M14 32 L42 18 L46 26 L20 40 Z" fill="var(--hueso-puro)" />
            <path d="M42 18 L52 22 L46 26 Z" fill="var(--cobre-claro)" />
            <circle cx="18" cy="38" r="3" fill="var(--cobre-claro)" />
          </svg>
          <span>
            Cuchilla <em>&amp;</em> Oficio
          </span>
        </Link>

        <nav className="header__nav">
          {autenticado ? (
            <>
              <Link to="/reservar" className="header__link">
                Reservar turno
              </Link>
              <Link to="/mis-turnos" className="header__link">
                Mis turnos
              </Link>
              <span className="header__usuario">Hola, {user.nombre.split(" ")[0]}</span>
              <button className="boton boton--fantasma" onClick={handleLogout}>
                Salir
              </button>
            </>
          ) : (
            <Link to="/login" className="boton">
              Iniciar sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
