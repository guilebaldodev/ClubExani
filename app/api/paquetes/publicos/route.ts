import { connectDB } from "@/app/utils/mongoose";
import Paquete from "@/models/Paquete";
import Simulador from "@/models/Simulador";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const examen = req.nextUrl.searchParams.get("examen");

    const query: Record<string, any> = {
      activo: true,
    };

    if (examen && examen !== "Todos") {
      query.examen = examen;
    }

    const paquetes = await Paquete.find(query)
      .select(
        "_id titulo slug examen categoria imagen precio precio_descuento totalPreguntas simuladores"
      )
      .populate({
        path: "simuladores",
        model: Simulador,
        select: "_id titulo slug imagen totalPreguntas tiempo activo",
      })
      .sort({
        examen: 1,
        createdAt: -1,
      })
      .lean();

    const paquetesPublicos = paquetes.filter(
      (paquete) =>
        paquete.slug &&
        paquete.simuladores?.length > 0 &&
        paquete.simuladores.every(
          (simulador: any) => simulador?.activo === true
        )
    );

    return NextResponse.json(
      { paquetes: paquetesPublicos },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Error al obtener paquetes públicos:", error);

    return NextResponse.json(
      { error: "Error al obtener paquetes públicos" },
      { status: 500 }
    );
  }
}