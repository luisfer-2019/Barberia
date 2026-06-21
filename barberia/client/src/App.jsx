// App.jsx
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import RutaProtegida from "./components/RutaProtegida";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Reservar from "./pages/Reservar";
import MisTurnos from "./pages/MisTurnos";
import PanelBarbero from "./pages/PanelBarbero";

export default function App() {
  return (
    <AuthProvider>
      <Header />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/reservar"
          element={
            <RutaProtegida>
              <Reservar />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-turnos"
          element={
            <RutaProtegida>
              <MisTurnos />
            </RutaProtegida>
          }
        />
        <Route path="/panel-barbero" element={<PanelBarbero />} />
        <Route path="*" element={<Landing />} />
      </Routes>
      <Footer />
    </AuthProvider>
  );
}
