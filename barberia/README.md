# Cuchilla & Oficio — App de turnos para barbería

Demo full stack funcional: landing page, login/registro, calendario de
disponibilidad real, reserva de turnos y notificación por email (simulada
en consola) al peluquero.

## Estructura

```
barberia/
├── server/   → Backend Express (API REST + "base de datos" en JSON)
└── client/   → Frontend React + Vite
```

## Cómo correrlo

Necesitas Node.js 18+ instalado. Abre **dos terminales**.

### 1. Backend

```bash
cd server
npm install
npm start          # o: node src/index.js
```

Queda corriendo en `http://localhost:4000`.

Por defecto NO hay credenciales de email configuradas, así que las
notificaciones al peluquero se simulan: aparecen impresas en la consola
del servidor y se guardan en un log interno (visible en el panel del
barbero dentro de la app). Si quieres enviar emails reales, copia
`server/.env.example` a `server/.env` y completa las variables SMTP
(por ejemplo usando una cuenta de Gmail con "contraseña de aplicación",
o un servicio como Resend/Mailtrap).

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Abre `http://localhost:5173` en el navegador. El frontend ya tiene
configurado un proxy hacia el backend (`/api` → `localhost:4000`), así
que no necesitas configurar nada de CORS.

## Flujo de uso

1. Entra al landing page.
2. Click en "Iniciar sesión" → pestaña "Registrarme" para crear tu cuenta.
3. Te lleva directo a "Reservar": elige servicio, día y hora disponible.
4. Confirma el turno → se notifica al barbero (consola/log) y queda en
   "Mis turnos", desde donde también puedes cancelarlo.
5. `http://localhost:5173/panel-barbero` muestra la agenda completa y el
   historial de notificaciones, simulando lo que vería el peluquero.

## Notas técnicas

- **Persistencia**: usa un archivo `server/data/db.json` en vez de una
  base de datos real, para que la demo corra sin instalar nada adicional.
  Es fácil de migrar a Postgres/SQLite más adelante sin tocar las rutas.
- **Autenticación**: JWT + contraseñas hasheadas con bcrypt.
- **Zona horaria**: toda la lógica de horarios está anclada explícitamente
  a `America/Bogota` (UTC-5), sin importar en qué timezone corra el
  servidor o el navegador.
- **Horario de atención** (editable en `server/src/availability.js`):
  - Lunes a jueves: 9:00 a.m. – 7:00 p.m.
  - Viernes: 9:00 a.m. – 8:00 p.m.
  - Sábado: 9:00 a.m. – 5:00 p.m.
  - Domingo: cerrado
- **Servicios y precios**: editables en `server/src/db.js` (objeto
  `services` dentro de `defaultData`).

## Siguientes pasos sugeridos (si quieres llevarlo a producción)

- Cambiar el almacenamiento JSON por una base de datos real (Postgres).
- Configurar SMTP real para las notificaciones por email.
- Agregar recordatorios automáticos (24h antes) por email/WhatsApp.
- Agregar un rol de "barbero" con su propio login para el panel interno.
- Desplegar backend y frontend (Render/Railway/Vercel, por ejemplo).
