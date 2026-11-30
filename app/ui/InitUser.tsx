"use client";

import { useUserStore } from "@/stores/userStore";
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";

export default function InitUser() {
  const { isSignedIn, isLoaded, user } = useUser();

  const setUser = useUserStore((state) => state.setUser);
  const resetUser = useUserStore((state) => state.resetUser);

  const userId = user?.id;

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn || !userId) {
      resetUser();
      return;
    }

    const controller = new AbortController();

    const init = async () => {
      try {
        const res = await fetch("/api/usuario/init", {
          method: "POST",
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!res.ok) {
          console.error("Fallo init user:", res.status);
          return;
        }

        const data = await res.json();

        if (controller.signal.aborted) return;

        setUser({
          clerkId: data.clerkId,
          email: data.email,
          nombre: data.nombre,
          estado: data.estado,
          edad: data.edad,
          rol: data.rol,
          simuladoresCanjeados: data.simuladoresCanjeados ?? [],
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error al inicializar usuario:", error);
        }
      }
    };

    init();

    return () => controller.abort();
  }, [isLoaded, isSignedIn, userId, setUser, resetUser]);

  return null;
}