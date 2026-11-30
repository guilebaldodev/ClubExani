"use client";

import { useEffect, useState } from "react";
import PaqueteDetalle, {
  type PaqueteDetalleData,
} from "@/app/panel-de-control/paquetes/PaqueteDetalle";

export default function VistaPreviaPaquetePage() {
  const [paquete, setPaquete] =
    useState<PaqueteDetalleData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const datos = localStorage.getItem("preview-paquete");

      if (!datos) {
        throw new Error(
          "No hay información disponible para la vista previa."
        );
      }

      const data = JSON.parse(datos);

      setPaquete({
        ...data,
        simuladores: data.simuladoresDetalle ?? [],
      });

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo cargar la vista previa"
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

  if (!paquete) {
    return <p>No hay datos del paquete.</p>;
  }

  return (
    <>
      <div
        style={{
          backgroundColor: "#fff4cf",
          color: "#856404",
          padding: "12px 20px",
          textAlign: "center",
          fontSize: "14px",
          fontWeight: 600,
        }}
      >
        Vista previa · Cambios sin guardar
      </div>

      <PaqueteDetalle
        paquete={paquete}
        preview={true}
      />
    </>
  );
}