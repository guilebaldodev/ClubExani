"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import MobileNavbar from "./MobileNavbar";
import {
  SignedIn,
  SignedOut,
  SignInButton,
} from "@clerk/nextjs";
import UserIcon from "../shared/UserIcon";
import styles from "./LandingHeader.module.css";

const Header = () => {
  const [menu, setMenu] = useState(false);
  const [aprendizaje, setAprendizaje] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setMenu(false);
    setAprendizaje(false);
  }, [pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setAprendizaje(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAprendizaje(false);
        setMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  if (pathname?.includes("/plataforma/simular/")) {
    return null;
  }

  return (
    <header className={styles.header}>
      {menu && (
        <MobileNavbar onClose={() => setMenu(false)} />
      )}

      <Link href="/" className={styles.logotype}>
        <Image
          src="/layout/logo.png"
          alt="Logotipo"
          width={40}
          height={40}
        />

        <h2>
          <span>Simu</span>landum
        </h2>
      </Link>

      <nav className={styles.navbar}>
        <Link href="/simuladores">Simuladores</Link>
        <Link href="/guias">Guías</Link>
        <Link href="/como-funciona">Cómo funciona</Link>
        <Link href="/blog">Blog</Link>
      </nav>

      <div className={styles.rightButtons}>
        <SignedOut>
          <SignInButton mode="modal">
            <button className={styles.loginButton}>
              Iniciar sesión
            </button>
          </SignInButton>
        </SignedOut>

        <SignedIn>
          <div
            className={styles.dropdown}
            ref={dropdownRef}
          >
            <button
              type="button"
              className={styles.learningButton}
              onClick={() => setAprendizaje(!aprendizaje)}
              aria-expanded={aprendizaje}
            >
              Mi aprendizaje

              <svg
                className={`${styles.arrow} ${
                  aprendizaje ? styles.arrowOpen : ""
                }`}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {aprendizaje && (
              <div className={styles.dropdownContent}>
                <Link
                  href="/plataforma"
                  onClick={() => setAprendizaje(false)}
                >
                  Mi panel
                </Link>

                <Link
                  href="/plataforma/mis-simuladores"
                  onClick={() => setAprendizaje(false)}
                >
                  Mis simuladores
                </Link>

                <Link
                  href="/plataforma/mis-guias"
                  onClick={() => setAprendizaje(false)}
                >
                  Mis guías
                </Link>

                <Link
                  href="/plataforma/resultados"
                  onClick={() => setAprendizaje(false)}
                >
                  Mis resultados
                </Link>
              </div>
            )}
          </div>

          <UserIcon />
        </SignedIn>
      </div>

      <button
        type="button"
        className={styles.burgerMenu}
        onClick={() => setMenu(true)}
        aria-label="Abrir menú"
        aria-expanded={menu}
      >
        <Image
          src="/layout/black-burger.png"
          height={28}
          width={28}
          alt=""
        />
      </button>
    </header>
  );
};

export default Header;