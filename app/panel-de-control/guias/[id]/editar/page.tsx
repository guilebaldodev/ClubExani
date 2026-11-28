"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import GuiaForm from "@/app/ui/admin/GuiaForm";
import {
  guiaSchema,
  GuiaFormValues,
} from "@/schemas/guiaSchema";
import { z } from "zod";

const guiaEdicionSchema = guiaSchema.innerType().extend({
  paginas: z.number().int().min(0).default(0),
});

export default function EditarGuiaPage() {

  const { id } = useParams<{ id: string }>();

  const [guia, setGuia] =
    useState<GuiaFormValues | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const cargarGuia = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/guias/${id}`, {
          signal: controller.signal,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || "No se pudo obtener la guía"
          );
        }

        const validation = guiaEdicionSchema.safeParse(data);

        if (!validation.success) {
          console.error(validation.error.format());

          throw new Error(
            "Los datos de la guía no son válidos"
          );
        }

        if (!controller.signal.aborted) {
          setGuia(validation.data);
        }

      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Error al cargar la guía"
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    cargarGuia();

    return () => controller.abort();

  }, [id]);

  if (loading) {
    return <p>Cargando guía...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!guia) {
    return <p>Guía no encontrada.</p>;
  }

  return (
    <GuiaForm
      key={id}
      guiaId={id}
      initialValues={guia}
    />
  );
}