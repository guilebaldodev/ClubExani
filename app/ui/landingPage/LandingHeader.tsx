'use client'

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import MobileNavbar from './MobileNavbar';
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs';
import UserIcon from '../shared/UserIcon';
import BarraAvisoMonedas from '../avisos/BarraAvisoMonedas';

const Header = () => {
  const [menu, setmenu] = useState(false);
  const router = useRouter();

  return (
    <>
      <header className="header">
        {
          menu &&
          <MobileNavbar onClose={() => {
            setmenu(false);
          }} />
        }

        <div className="logotype" onClick={() => router.push("/")}>
          <Image
            src="/layout/logo.png"
            alt="Logotipo"
            width={60}
            height={50}
          />
          <h2>
            <span className="primary-color">Simu</span>
            landum
          </h2>
        </div>

        <Image
          onClick={() => {
            setmenu(true);
          }}
          className="burger-menu"
          src="/layout/black-burger.png"
          height={28}
          width={28}
          alt="burger menu"
        />

        <nav className="navbar">
          <Link href="/simuladores">Simuladores</Link>
          <Link href="/como-funciona">Como funciona</Link>
          <Link href="/creditos">Monedas</Link>
          <Link href="/blog">Blog</Link>
        </nav>

        <div className="right-buttons">
          <button
            className="navbar__button"
            onClick={() => router.push("/plataforma")}
          >
            Plataforma
          </button>

          <SignedOut>
            <SignInButton mode="modal">
              <button className="login-button">
                Iniciar sesion
              </button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <UserIcon />
          </SignedIn>
        </div>
      </header>

      <BarraAvisoMonedas />
    </>
  );
};

export default Header;