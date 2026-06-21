// components/Footer.jsx
export default function Footer() {
  return (
    <footer className="footer">
      <div className="contenedor footer__inner">
        <p>© {new Date().getFullYear()} Cuchilla &amp; Oficio. Todos los derechos reservados.</p>
        <p className="footer__demo">Proyecto demo — pasarela de pago no incluida.</p>
      </div>
    </footer>
  );
}
