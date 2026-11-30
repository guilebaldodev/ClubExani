import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/app/utils/mongoose";
import Simulador from "@/models/Simulador";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const examen = request.nextUrl.searchParams.get("examen");

    const query: { activo: boolean; examen?: string } = {
      activo: true,
    };

    if (examen && examen !== "Todos") {
      query.examen = examen;
    }

    const simuladores = await Simulador.find(query)
      .select(
        "_id titulo slug examen categoria imagen tipo totalPreguntas tiempo uso_justo precio precio_descuento"
      )
      .sort({
        examen: 1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(
      { simuladores },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

  } catch (error) {
    console.error("Error al obtener simuladores públicos:", error);

    return NextResponse.json(
      { error: "Error al obtener los simuladores" },
      { status: 500 }
    );
  }
}