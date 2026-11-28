
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/app/utils/mongoose";
import Guia from "@/models/Guia";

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

    const guias = await Guia.find(query)
      .select(
        "_id titulo slug examen categoria imagen paginas precio precio_descuento"
      )
      .sort({
        examen: 1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(
      { guias },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

  } catch (error) {
    console.error("Error al obtener guías públicas:", error);

    return NextResponse.json(
      { error: "Error al obtener las guías" },
      { status: 500 }
    );
  }
}
