import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectDB } from "@/app/utils/mongoose";
import Usuario from "@/models/Usuario";
import "@/models/Guia";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    await connectDB();

    const usuario = await Usuario.findOne({
      clerkId: userId,
    })
      .select("guiasAdquiridas")
      .populate(
        "guiasAdquiridas.guiaId",
        "_id titulo slug imagen examen categoria paginas"
      )
      .lean();

    if (!usuario) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    const ahora = new Date();

    const guias = (usuario.guiasAdquiridas || [])
      .filter((item: any) => item.guiaId)
      .map((item: any) => ({
        ...item.guiaId,
        fechaAdquisicion: item.fecha,
        fechaExpiracion: item.fechaExpiracion,
        vigente: new Date(item.fechaExpiracion) > ahora,
      }));

    return NextResponse.json(
      { guias },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch (error) {
    console.error("Error al obtener mis guías:", error);

    return NextResponse.json(
      { error: "Error al obtener las guías" },
      { status: 500 }
    );
  }
}