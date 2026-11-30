"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import SimuladorForm from "@/app/ui/admin/SimuladorAdmin";
import { simuladorSchema } from "@/schemas/simuladorSchema";
import { z } from "zod";

type SimuladorFormValues = z.infer<typeof simuladorSchema>;

const simuladorEdicionSchema = simuladorSchema.innerType().extend({
  slug: z.string().default(""),
  categoria: z.string().default(""),
});

export default function EditarSimuladorPage() {
  const { id } = useParams<{ id: string }>();

  const [simulador, setSimulador] =
    useState<SimuladorFormValues | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const cargarSimulador = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/simuladores/${id}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            data.error || "No se pudo obtener el simulador"
          );
        }

        const validation = simuladorEdicionSchema.safeParse(data);

        if (!validation.success) {
          console.error(validation.error.format());

          throw new Error(
            "Los datos del simulador no son válidos"
          );
        }

        if (!controller.signal.aborted) {
          setSimulador(validation.data);
        }

      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Error al cargar el simulador"
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    cargarSimulador();

    return () => controller.abort();

  }, [id]);

  if (loading) {
    return <p>Cargando simulador...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!simulador) {
    return <p>Simulador no encontrado.</p>;
  }

  return (
    <SimuladorForm
      key={id}
      simuladorId={id}
      initialValues={simulador}
    />
  );
}