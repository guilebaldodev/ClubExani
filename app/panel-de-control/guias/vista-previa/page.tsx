"use client";

import { useEffect, useState } from "react";

import GuiaDetalle, {
  type GuiaDetalleData,
} from "@/app/ui/guias/GuiaDetalle";

import type { GuiaFormValues } from "@/schemas/guiaSchema";

type SimuladorPreview = {
  _id: string;
  titulo: string;
  imagen: string;
  totalPreguntas: number;
};

type DatosPreview = Omit<GuiaFormValues, "archivo">;

export default function VistaPreviaPage() {
  const [guia, setGuia] =
    useState<GuiaDetalleData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarVistaPrevia = async () => {
      try {
        const stored = sessionStorage.getItem(
          "guia-vista-previa"
        );

        if (!stored) {
          throw new Error(
            "No hay datos disponibles para la vista previa."
          );
        }

        const data: DatosPreview = JSON.parse(stored);

        const res = await fetch(
          "/api/simuladores?options=true"
        );

        if (!res.ok) {
          throw new Error(
            "No se pudieron cargar los simuladores."
          );
        }

        const result = await res.json();

        const simuladores: SimuladorPreview[] =
          Array.isArray(result)
            ? result
            : result.simuladores;

        const diagnostico =
          simuladores.find(
            (s) => s._id === data.diagnostico.simulador
          ) ?? null;

        const simuladoresIncluidos = data.simuladores
          .map((id) =>
            simuladores.find((s) => s._id === id)
          )
          .filter(
            (s): s is SimuladorPreview => Boolean(s)
          );

        const { activo, ...publicData } = data;

        const guiaPreview: GuiaDetalleData = {
          ...publicData,

          diagnostico: {
            visible: data.diagnostico.visible,
            simulador: diagnostico,
          },

          simuladores: simuladoresIncluidos,
        };

        setGuia(guiaPreview);

      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Error al cargar la vista previa."
        );

      } finally {
        setLoading(false);
      }
    };

    cargarVistaPrevia();
  }, []);

  if (loading) {
    return <p>Cargando vista previa...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!guia) {
    return <p>No hay información disponible.</p>;
  }

  return (
    <>
      <div
        style={{
          background: "#FFF4D6",
          borderBottom: "1px solid #FFC74F",
          padding: "15px",
          textAlign: "center",
          fontSize: "14px",
          fontWeight: 600,
          color: "#795500",
        }}
      >
        Vista previa de la guía · Cambios sin guardar
      </div>

      <GuiaDetalle guia={guia} />
    </>
  );
}