
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import mongoose from "mongoose";
import { connectDB } from "@/app/utils/mongoose";
import Usuario from "@/models/Usuario";
import Guia from "@/models/Guia";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: Request,
  { params }: Params
) {
  try {
    const { userId } = await auth();
    const { id } = await params;

    // 1. Verificar sesión
    if (!userId) {
      return NextResponse.json(
        { error: "Debes iniciar sesión" },
        { status: 401 }
      );
    }

    // 2. Validar identificador
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Identificador inválido" },
        { status: 400 }
      );
    }

    await connectDB();

    // 3. Verificar compra y vigencia
    const acceso = await Usuario.exists({
      clerkId: userId,
      guiasAdquiridas: {
        $elemMatch: {
          guiaId: new mongoose.Types.ObjectId(id),
          fechaExpiracion: {
            $gt: new Date(),
          },
        },
      },
    });

    if (!acceso) {
      return NextResponse.json(
        { error: "No tienes acceso vigente a esta guía" },
        { status: 403 }
      );
    }

    // 4. Obtener información de la guía
    const guia = await Guia.findById(id)
      .select("archivo slug")
      .lean();

    if (!guia || !guia.archivo) {
      return NextResponse.json(
        { error: "Guía no encontrada" },
        { status: 404 }
      );
    }

    // 5. Obtener PDF privado desde Vercel Blob
    const result = await get(guia.archivo, {
      access: "private",
    });

    if (!result || result.statusCode !== 200) {
      return NextResponse.json(
        { error: "Archivo no disponible" },
        { status: 404 }
      );
    }

    // 6. Nombre del archivo
    const nombreArchivo = `${guia.slug}.pdf`.replace(
      /[^a-zA-Z0-9._-]/g,
      "-"
    );

    // 7. Entregar PDF al usuario
    return new Response(result.stream, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          `attachment; filename="${nombreArchivo}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });

  } catch (error) {
    console.error("Error al descargar guía:", error);

    return NextResponse.json(
      { error: "Error al descargar la guía" },
      { status: 500 }
    );
  }
}
