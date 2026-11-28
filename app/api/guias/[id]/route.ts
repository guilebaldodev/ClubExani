
import { connectDB } from "@/app/utils/mongoose";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { guiaSchema } from "@/schemas/guiaSchema";
import Guia from "@/models/Guia";
import Simulador from "@/models/Simulador";
import Usuario from "@/models/Usuario";
import mongoose from "mongoose";

type Params = {
  params: Promise<{ id: string }>;
};

// OBTENER GUÍA

export async function GET(req: Request, { params }: Params) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    await connectDB();

    const guia = await Guia.findById(id).lean();

    if (!guia) {
      return NextResponse.json(
        { error: "Guía no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(guia);

  } catch (error) {
    console.error("Error al obtener guía:", error);

    return NextResponse.json(
      { error: "Error al obtener guía" },
      { status: 500 }
    );
  }
}

// ACTUALIZAR GUÍA

export async function PUT(req: Request, { params }: Params) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const validation = guiaSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Datos inválidos",
          details: validation.error.format(),
        },
        { status: 400 }
      );
    }

    const data = validation.data;
    const simuladoresIds = [...new Set(data.simuladores)];

    await connectDB();

    // Verificar que el slug no pertenezca a otra guía

    const slugExistente = await Guia.exists({
      slug: data.slug,
      _id: { $ne: id },
    });

    if (slugExistente) {
      return NextResponse.json(
        { error: "Ya existe una guía con este slug" },
        { status: 409 }
      );
    }

    // Verificar simuladores incluidos

    if (simuladoresIds.length > 0) {
      const cantidad = await Simulador.countDocuments({
        _id: { $in: simuladoresIds },
      });

      if (cantidad !== simuladoresIds.length) {
        return NextResponse.json(
          { error: "Uno o más simuladores no existen" },
          { status: 400 }
        );
      }
    }

    // Verificar diagnóstico

    if (data.diagnostico.simulador) {
      const existe = await Simulador.exists({
        _id: data.diagnostico.simulador,
      });

      if (!existe) {
        return NextResponse.json(
          { error: "El diagnóstico no existe" },
          { status: 400 }
        );
      }
    }

    // Actualizar guía

    const guia = await Guia.findByIdAndUpdate(
      id,
      {
        ...data,
        simuladores: simuladoresIds,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!guia) {
      return NextResponse.json(
        { error: "Guía no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Guía actualizada correctamente",
      guia,
    });

  } catch (error) {
    console.error("Error al actualizar guía:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { error: "Ya existe una guía con este slug" },
        { status: 409 }
      );
    }

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "JSON inválido" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Error al actualizar guía" },
      { status: 500 }
    );
  }
}

// ELIMINAR GUÍA

export async function DELETE(req: Request, { params }: Params) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    await connectDB();

    const guia = await Guia.findById(id);

    if (!guia) {
      return NextResponse.json(
        { error: "Guía no encontrada" },
        { status: 404 }
      );
    }

    // Verificar si algún usuario adquirió la guía

    const compradores = await Usuario.exists({
      "guiasAdquiridas.guiaId": id,
    });

    if (compradores) {
      return NextResponse.json(
        {
          error:
            "Esta guía tiene compradores. Puedes desactivarla, pero no eliminarla.",
        },
        { status: 409 }
      );
    }

    // Eliminar guía de MongoDB

    await Guia.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Guía eliminada correctamente",
    });

  } catch (error) {
    console.error("Error al eliminar guía:", error);

    return NextResponse.json(
      { error: "Error al eliminar guía" },
      { status: 500 }
    );
  }
}
