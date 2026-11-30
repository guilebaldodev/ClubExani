"use client";

import { useEffect, useState } from "react";

import SimuladorDetalle, {
  type SimuladorDetalleData,
} from "@/app/panel-de-control/simuladores/SimuladorDetalle";

export default function VistaPreviaPage() {
  const [simulador, setSimulador] =
    useState<SimuladorDetalleData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(
        "preview-simulator"
      );

      if (!stored) {
        throw new Error(
          "No hay datos disponibles para la vista previa."
        );
      }

      const data = JSON.parse(stored);

      const simuladorPreview: SimuladorDetalleData = {
        ...data,
        guias: [],
      };

      setSimulador(simuladorPreview);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Error al cargar la vista previa."
      );

    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return <p>Cargando vista previa...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!simulador) {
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
        Vista previa del simulador · Cambios sin guardar
      </div>

      <SimuladorDetalle
        simulador={simulador}
        preview={true}
      />
    </>
  );
}