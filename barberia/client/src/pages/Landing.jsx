// pages/Landing.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import PizarraTurnos from "../components/PizarraTurnos";

export default function Landing() {
  const { autenticado } = useAuth();
  const [servicios, setServicios] = useState([]);

  useEffect(() => {
    api
      .servicios()
      .then((data) => setServicios(data.servicios))
      .catch(() => setServicios([]));
  }, []);

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <div className="contenedor hero__grid">
          <div className="hero__texto">
            <p className="eyebrow">Barbería de oficio, desde 2010</p>
            <h1 className="hero__titulo">
              Tu turno,
              <br />
              sin esperas
              <br />
              en la puerta.
            </h1>
            <p className="hero__bajada">
              Reserva tu corte, barba o afeitado clásico en segundos. Eliges el día, la hora
              y el servicio — nosotros tenemos la navaja lista.
            </p>
            <div className="hero__acciones">
              <Link to={autenticado ? "/reservar" : "/login"} className="boton">
                Reservar un turno
              </Link>
              <a href="#servicios" className="boton boton--fantasma">
                Ver servicios
              </a>
            </div>
          </div>

          <div className="hero__ilustracion">
            <PizarraTurnos />
          </div>
        </div>
      </section>

      {/* SERVICIOS */}
      <section className="seccion" id="servicios">
        <div className="contenedor">
          <p className="eyebrow">Lo que hacemos</p>
          <h2 className="seccion__titulo">Servicios y precios</h2>

          <div className="servicios-grid">
            {servicios.map((s) => (
              <div className="tarjeta servicio-card" key={s.id}>
                <h3 className="servicio-card__nombre">{s.nombre}</h3>
                <p className="servicio-card__duracion">{s.duracionMin} minutos aprox.</p>
                <p className="servicio-card__precio">
                  ${s.precio.toLocaleString("es-CO")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section className="seccion seccion--alterna">
        <div className="contenedor">
          <p className="eyebrow">Tres pasos</p>
          <h2 className="seccion__titulo">Así de simple</h2>

          <div className="pasos-grid">
            <div className="paso">
              <span className="paso__numero">01</span>
              <h3>Crea tu cuenta</h3>
              <p>Regístrate con tu nombre, email y teléfono. Toma menos de un minuto.</p>
            </div>
            <div className="paso">
              <span className="paso__numero">02</span>
              <h3>Elige día y hora</h3>
              <p>Mira el calendario real de disponibilidad y escoge el horario que te sirva.</p>
            </div>
            <div className="paso">
              <span className="paso__numero">03</span>
              <h3>Listo, te esperamos</h3>
              <p>Le avisamos al barbero automáticamente. Tú solo preséntate a tu hora.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SOBRE NOSOTROS / UBICACIÓN */}
      <section className="seccion">
        <div className="contenedor sobre-grid">
          <div>
            <p className="eyebrow">El local</p>
            <h2 className="seccion__titulo">Oficio de barrio, trato de siempre</h2>
            <p className="sobre__texto">
              Llevamos más de una década en el mismo local, con sillón de cuero, espuma
              caliente y la misma navaja de toda la vida. Atendemos con cita para que tu
              tiempo valga lo mismo que el nuestro.
            </p>
            <ul className="sobre__lista">
              <li>Lunes a viernes: 9:00 a.m. – 7:00 p.m. (viernes hasta 8:00 p.m.)</li>
              <li>Sábados: 9:00 a.m. – 5:00 p.m.</li>
              <li>Domingos: cerrado</li>
            </ul>
          </div>
          <div className="tarjeta sobre__tarjeta">
            <h3>Don Mauricio</h3>
            <p className="eyebrow">Barbero principal</p>
            <p className="sobre__texto">
              Más de 15 años de oficio. Especialista en cortes clásicos y afeitado a navaja.
            </p>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="cta-final">
        <div className="contenedor cta-final__inner">
          <h2>¿Listo para tu corte?</h2>
          <Link to={autenticado ? "/reservar" : "/login"} className="boton">
            Reservar ahora
          </Link>
        </div>
      </section>
    </main>
  );
}
