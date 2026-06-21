// context/AuthContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

const STORAGE_KEY = "cuchilla_oficio_sesion";

function leerSesionGuardada() {
  const guardado = localStorage.getItem(STORAGE_KEY);
  if (!guardado) return { user: null, token: null };
  try {
    const { user, token } = JSON.parse(guardado);
    return { user, token };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return { user: null, token: null };
  }
}

export function AuthProvider({ children }) {
  const [{ user, token }, setSesion] = useState(leerSesionGuardada);
  // La lectura de localStorage es sincrónica, así que no hay un estado de carga real,
  // pero conservamos la bandera para no cambiar la forma del contexto que usan las rutas.
  const cargando = false;

  const guardarSesion = useCallback((user, token) => {
    setSesion({ user, token });
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
  }, []);

  const login = useCallback(
    async (email, password) => {
      const data = await api.login({ email, password });
      guardarSesion(data.user, data.token);
      return data.user;
    },
    [guardarSesion]
  );

  const registro = useCallback(
    async ({ nombre, email, telefono, password }) => {
      const data = await api.registro({ nombre, email, telefono, password });
      guardarSesion(data.user, data.token);
      return data.user;
    },
    [guardarSesion]
  );

  const logout = useCallback(() => {
    setSesion({ user: null, token: null });
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, cargando, login, registro, logout, autenticado: !!token }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
