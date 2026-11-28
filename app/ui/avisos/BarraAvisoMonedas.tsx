'use client';

import { useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import AnuncioMonedas from './AnuncioMonedas';
import styles from './AvisosMonedas.module.css';

export default function BarraAvisoMonedas() {
  const modalRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  const abrirModal = () => {
    if (modalRef.current && !modalRef.current.open) {
      modalRef.current.showModal();
    }
  };

  const cerrarModal = () => {
    modalRef.current?.close();
  };

  useEffect(() => {
    if (
      pathname === '/creditos' ||
      pathname === '/plataforma/monedas'
    ) {
      abrirModal();
    }
  }, [pathname]);

  return (
    <>
      <aside className={styles.barraAviso}>
        <p>
          <strong>¡Aviso importante!</strong>{' '}
          El 4 de diciembre eliminaremos el sistema de
          monedas de Simulandum. Utiliza tus monedas
          antes de esta fecha.{' '}

          <button
            type="button"
            className={styles.enlaceAviso}
            onClick={abrirModal}
          >
            Más información
          </button>
        </p>
      </aside>

      <dialog
        ref={modalRef}
        className={styles.modal}
        aria-label="Actualización de Simulandum"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            cerrarModal();
          }
        }}
      >
        <div className={styles.modalContenido}>
          <button
            type="button"
            className={styles.cerrarModal}
            onClick={cerrarModal}
            aria-label="Cerrar anuncio"
          >
            ×
          </button>

          <AnuncioMonedas />

          <div className={styles.modalAcciones}>
            <button
              type="button"
              className={styles.botonEntendido}
              onClick={cerrarModal}
            >
              Entendido
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}