"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import PaqueteForm from "@/app/ui/admin/PaqueteAdmin";
import { paqueteSchema } from "@/schemas/paqueteSchema";
import { z } from "zod";

type PaqueteFormValues = z.infer<typeof paqueteSchema>;

const paqueteEdicionSchema = paqueteSchema.innerType().extend({
  slug: z.string().default(""),
  categoria: z.string().default(""),

  simuladores: z.array(
    z.union([
      z.string(),
      z.object({
        _id: z.string(),
      }),
    ])
  ).default([]).transform((simuladores) =>
    simuladores.map((simulador) =>
      typeof simulador === "string"
        ? simulador
        : simulador._id
    )
  ),
});

export default function EditarPaquetePage() {
  const { id } = useParams<{ id: string }>();

  const [paquete, setPaquete] =
    useState<PaqueteFormValues | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const cargarPaquete = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/paquetes/${id}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || "No se pudo obtener el paquete"
          );
        }

        const validation = paqueteEdicionSchema.safeParse(data);

        if (!validation.success) {
          console.error(validation.error.format());

          throw new Error(
            "Los datos del paquete no son válidos"
          );
        }

        if (!controller.signal.aborted) {
          setPaquete(validation.data);
        }

      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Error al cargar el paquete"
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    cargarPaquete();

    return () => controller.abort();

  }, [id]);

  if (loading) {
    return <p>Cargando paquete...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!paquete) {
    return <p>Paquete no encontrado.</p>;
  }

  return (
    <PaqueteForm
      key={id}
      paqueteId={id}
      initialValues={paquete}
    />
  );
}