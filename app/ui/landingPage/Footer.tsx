import Link from "next/link";
import Image from "next/image";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">

        <div className="footer-logotype">
          <Image
            src="/layout/logo.png"
            alt="Simulandum"
            width={50}
            height={50}
          />
          <h3>Simulandum</h3>
        </div>

        <div className="footer-section">
          <h4>Mi aprendizaje</h4>

          <ul>
            <li>
              <Link href="/plataforma">
                Mi panel
              </Link>
            </li>

            <li>
              <Link href="/plataforma/mis-simuladores">
                Mis simuladores
              </Link>
            </li>

            <li>
              <Link href="/plataforma/mis-guias">
                Mis guías
              </Link>
            </li>

            <li>
              <Link href="/plataforma/resultados">
                Mis resultados
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Explorar</h4>

          <ul>
            <li>
              <Link href="/simuladores">
                Simuladores
              </Link>
            </li>

            <li>
              <Link href="/guias">
                Guías de estudio
              </Link>
            </li>

            <li>
              <Link href="/como-funciona">
                Cómo funciona
              </Link>
            </li>

            <li>
              <Link href="/blog">
                Blog
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Información</h4>

          <ul>
            <li>
              <Link href="/contacto">
                Contacto
              </Link>
            </li>

            <li>
              <Link href="/terminos-y-condiciones">
                Términos y condiciones
              </Link>
            </li>

            <li>
              <Link href="/politica-de-privacidad">
                Política de privacidad
              </Link>
            </li>

            <li>
              <Link href="/politica-de-devoluciones">
                Política de devoluciones
              </Link>
            </li>
          </ul>
        </div>

      </div>

      <div className="footer-info">
        <p>
          Copyright © {new Date().getFullYear()} Simulandum.
          Todos los derechos reservados.
        </p>

        <div className="footer-contact">
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="https://www.facebook.com/profile.php?id=61576940260098&locale=es_LA"
            aria-label="Facebook"
          >
            <img
              src="/layout/facebook-icon.png"
              alt="Facebook"
            />
          </a>

          <a
            target="_blank"
            rel="noopener noreferrer"
            href="https://www.tiktok.com/@simulandum"
            aria-label="TikTok"
          >
            <img
              src="/layout/tiktok-icon.png"
              alt="TikTok"
            />
          </a>

          <a
            target="_blank"
            rel="noopener noreferrer"
            href="https://www.youtube.com/@Simulandum"
            aria-label="YouTube"
          >
            <img
              src="/layout/youtube-icon.png"
              alt="YouTube"
            />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;