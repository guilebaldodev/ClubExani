"use client";

import Link from "next/link";
import Image from "next/image";
import {
  SignedIn,
  SignedOut,
  SignInButton,
} from "@clerk/nextjs";
import UserIcon from "../shared/UserIcon";
import styles from "./mobileNavbar.module.css";

interface MobileMenuProps {
  onClose: () => void;
}

const MobileMenu = ({ onClose }: MobileMenuProps) => {
  return (
    <div
      className={`${styles["mobile-menu"]} ${styles["slide-enter"]}`}
    >
      <div className={styles["menu-header"]}>
        <Link
          href="/"
          onClick={onClose}
          className={styles["menu-header-left"]}
        >
          <Image
            src="/layout/logo.png"
            alt="Logotipo"
            width={32}
            height={32}
          />

          <p className={styles["menu-title"]}>
            <span>Simu</span>landum
          </p>
        </Link>

        <button
          type="button"
          className={styles["menu-close-icon"]}
          onClick={onClose}
          aria-label="Cerrar menú"
        >
          <Image
            src="/layout/x.png"
            width={25}
            height={25}
            alt=""
          />
        </button>
      </div>

      <div className={styles["menu-options"]}>
        <div className={styles["menu-item"]}>
          <Link href="/simuladores" onClick={onClose}>
            Simuladores
          </Link>
        </div>

        <div className={styles["menu-item"]}>
          <Link href="/guias" onClick={onClose}>
            Guías
          </Link>
        </div>

        <div className={styles["menu-item"]}>
          <Link href="/como-funciona" onClick={onClose}>
            Cómo funciona
          </Link>
        </div>

        <div className={styles["menu-item"]}>
          <Link href="/blog" onClick={onClose}>
            Blog
          </Link>
        </div>

        <div className={styles["menu-item"]}>
          <Link href="/contacto" onClick={onClose}>
            Contacto
          </Link>
        </div>

        <SignedIn>
          <h3 className={styles["section-title"]}>
            Mi aprendizaje
          </h3>

          <div className={styles["menu-item"]}>
            <Link href="/plataforma" onClick={onClose}>
              Mi panel
            </Link>
          </div>

          <div className={styles["menu-item"]}>
            <Link
              href="/plataforma/mis-simuladores"
              onClick={onClose}
            >
              Mis simuladores
            </Link>
          </div>

          <div className={styles["menu-item"]}>
            <Link
              href="/plataforma/mis-guias"
              onClick={onClose}
            >
              Mis guías
            </Link>
          </div>

          <div className={styles["menu-item"]}>
            <Link
              href="/plataforma/resultados"
              onClick={onClose}
            >
              Mis resultados
            </Link>
          </div>
        </SignedIn>
      </div>

      <div className={styles["account-section"]}>
        <SignedOut>
          <SignInButton mode="modal">
            <button
              className={styles["login-button"]}
              onClick={onClose}
            >
              Iniciar sesión
            </button>
          </SignInButton>
        </SignedOut>

        <SignedIn>
          <UserIcon />
        </SignedIn>
      </div>
    </div>
  );
};

export default MobileMenu;