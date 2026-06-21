// pages/Login.jsx
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [modo, setModo] = useState("login"); // "login" | "registro"
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const { login, registro } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.desde || "/reservar";

  function actualizar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      if (modo === "login") {
        await login(form.email, form.password);
      } else {
        await registro(form);
      }
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="auth-pagina">
      <div className="contenedor auth-contenedor">
        <div className="tarjeta auth-tarjeta">
          <p className="eyebrow">Cuchilla &amp; Oficio</p>
          <h1 className="auth-titulo">
            {modo === "login" ? "Inicia sesión" : "Crea tu cuenta"}
          </h1>
          <p className="auth-subtitulo">
            {modo === "login"
              ? "Para reservar tu turno necesitas tener una cuenta."
              : "Toma menos de un minuto, te lo prometemos."}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${modo === "login" ? "auth-tab--activo" : ""}`}
              onClick={() => setModo("login")}
            >
              Ingresar
            </button>
            <button
              type="button"
              className={`auth-tab ${modo === "registro" ? "auth-tab--activo" : ""}`}
              onClick={() => setModo("registro")}
            >
              Registrarme
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {modo === "registro" && (
              <label className="campo">
                <span>Nombre completo</span>
                <input
                  type="text"
                  required
                  value={form.nombre}
                  onChange={(e) => actualizar("nombre", e.target.value)}
                  placeholder="Juan Pérez"
                />
              </label>
            )}

            <label className="campo">
              <span>Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => actualizar("email", e.target.value)}
                placeholder="tu@email.com"
              />
            </label>

            {modo === "registro" && (
              <label className="campo">
                <span>Teléfono (opcional)</span>
                <input
                  type="tel"
                  value={form.telefono}
                  onChange={(e) => actualizar("telefono", e.target.value)}
                  placeholder="300 123 4567"
                />
              </label>
            )}

            <label className="campo">
              <span>Contraseña</span>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => actualizar("password", e.target.value)}
                placeholder="Mínimo 6 caracteres"
              />
            </label>

            {error && <p className="error-msg">{error}</p>}

            <button type="submit" className="boton boton--bloque" disabled={enviando}>
              {enviando
                ? "Un momento…"
                : modo === "login"
                ? "Ingresar"
                : "Crear cuenta y continuar"}
            </button>
          </form>

          <p className="auth-pie">
            <Link to="/">← Volver al inicio</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
