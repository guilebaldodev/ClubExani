"use client";

import { useUserStore } from "@/stores/userStore";
import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import styles from "./css/userIcon.module.css";

const UserIcon = () => {
  const { nombre, email } = useUserStore();
  const reset = useUserStore((state) => state.resetUser);

  const [isOpen, setIsOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const pathname = usePathname();
  const { signOut } = useClerk();

  const initial = (
    nombre.trim() || email.trim() || "U"
  ).charAt(0).toUpperCase();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSignOut = async () => {
    if (isSigningOut) return;

    setIsSigningOut(true);

    try {
      await signOut();
      reset();
      setIsOpen(false);
      router.replace("/");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div
      ref={menuRef}
      className={styles["container"]}
      style={{ userSelect: "none" }}
    >
      <button
        type="button"
        className={styles["user-icon"]}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Menú de usuario"
        aria-expanded={isOpen}
        style={{
          border: "none",
          fontFamily: "inherit",
        }}
      >
        {initial}
      </button>

      {isOpen && (
        <div className={styles["menu-container"]}>
          <div className={styles["menu-container-title"]}>
            <div className={styles["circle"]}>
              {initial}
            </div>

            <div className={styles["text"]}>
              <p>{nombre.trim() || "Usuario"}</p>
              <span>{email}</span>
            </div>
          </div>


          <div
            onClick={handleSignOut}
            className={styles["menu-item"]}
          >
            <img src="/layout/log-out-icon.png" alt="" />

            <p>
              {isSigningOut
                ? "Cerrando sesión..."
                : "Cerrar sesión"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserIcon;