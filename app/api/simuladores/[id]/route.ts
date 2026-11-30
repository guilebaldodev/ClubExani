import { connectDB } from "@/app/utils/mongoose";
import Pregunta from "@/models/Pregunta";
import Simulador from "@/models/Simulador";
import { simuladorSchema } from "@/schemas/simuladorSchema";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// OBTENER SIMULADOR

export async function GET(
  req: Request,
  { params }: RouteContext
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const simulador = await Simulador.findById(id).lean();

    if (!simulador) {
      return NextResponse.json(
        { error: "Simulador no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(simulador);

  } catch (error) {
    console.error("Error al obtener simulador:", error);

    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}

// ACTUALIZAR SIMULADOR

export async function PUT(
  req: Request,
  { params }: RouteContext
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = simuladorSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Datos inválidos",
          detalles: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    // VERIFICAR SLUG DUPLICADO

    const existente = await Simulador.exists({
      slug: parsed.data.slug,
      _id: { $ne: id },
    });

    if (existente) {
      return NextResponse.json(
        { error: "Ya existe un simulador con este slug" },
        { status: 409 }
      );
    }

    // ACTUALIZAR INFORMACIÓN

    const simulador = await Simulador.findByIdAndUpdate(
      id,
      {
        $set: parsed.data,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!simulador) {
      return NextResponse.json(
        { error: "Simulador no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(simulador);

  } catch (error) {
    console.error("Error al actualizar simulador:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { error: "Ya existe un simulador con este slug" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}

// ELIMINAR SIMULADOR

export async function DELETE(
  req: Request,
  { params }: RouteContext
) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID inválido" },
        { status: 400 }
      );
    }

    const simulador = await Simulador.findById(id);

    if (!simulador) {
      return NextResponse.json(
        { error: "Simulador no encontrado" },
        { status: 404 }
      );
    }

    await Simulador.findByIdAndDelete(id);

    await Pregunta.updateMany(
      { simuladores: id },
      { $pull: { simuladores: id } }
    );

    return NextResponse.json({ ok: true });

  } catch (error) {
    console.error("Error al eliminar simulador:", error);

    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}