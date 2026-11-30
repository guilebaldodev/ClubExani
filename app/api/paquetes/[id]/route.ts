import { connectDB } from "@/app/utils/mongoose";
import { paqueteSchema } from "@/schemas/paqueteSchema";
import Paquete from "@/models/Paquete";
import Simulador from "@/models/Simulador";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

    const paquete = await Paquete.findById(id)
      .populate("simuladores")
      .lean();

    if (!paquete) {
      return NextResponse.json(
        { error: "Paquete no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(paquete);
  } catch (error) {
    console.error("Error al obtener paquete:", error);

    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}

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

    const paqueteExistente = await Paquete.exists({
      _id: id,
    });

    if (!paqueteExistente) {
      return NextResponse.json(
        { error: "Paquete no encontrado" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const parsed = paqueteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Datos inválidos",
          detalles: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Verificar que el slug no pertenezca a otro paquete
    const slugExistente = await Paquete.exists({
      slug: data.slug,
      _id: { $ne: id },
    });

    if (slugExistente) {
      return NextResponse.json(
        { error: "Ya existe un paquete con este slug" },
        { status: 409 }
      );
    }

    // Eliminar IDs duplicados
    const simuladoresIds = [
      ...new Set(data.simuladores.map((id) => id.toLowerCase())),
    ];

    // Consultar simuladores asociados
    const simuladores = await Simulador.find({
      _id: { $in: simuladoresIds },
    })
      .select("_id totalPreguntas activo")
      .lean();

    // Verificar que todos existan
    if (simuladores.length !== simuladoresIds.length) {
      return NextResponse.json(
        { error: "Uno o más simuladores no existen" },
        { status: 400 }
      );
    }

    // Validar paquetes activos
    if (data.activo) {
      if (simuladores.length === 0) {
        return NextResponse.json(
          {
            error: "Un paquete activo debe incluir al menos un simulador",
          },
          { status: 400 }
        );
      }

      if (simuladores.some((simulador) => !simulador.activo)) {
        return NextResponse.json(
          {
            error: "El paquete contiene simuladores inactivos",
          },
          { status: 400 }
        );
      }
    }

    // Calcular automáticamente el total de reactivos
    const totalPreguntas = simuladores.reduce(
      (total, simulador) =>
        total + (simulador.totalPreguntas || 0),
      0
    );

    // Actualizar paquete
    const paqueteActualizado = await Paquete.findByIdAndUpdate(
      id,
      {
        $set: {
          ...data,
          simuladores: simuladoresIds,
          totalPreguntas,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate("simuladores");

    if (!paqueteActualizado) {
      return NextResponse.json(
        { error: "Paquete no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(paqueteActualizado);
  } catch (error: any) {
    console.error("Error al actualizar paquete:", error);

    if (error?.code === 11000) {
      return NextResponse.json(
        { error: "Ya existe un paquete con este slug" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Error al actualizar paquete" },
      { status: 500 }
    );
  }
}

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

    const paquete = await Paquete.findByIdAndDelete(id);

    if (!paquete) {
      return NextResponse.json(
        { error: "Paquete no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error al eliminar paquete:", error);

    return NextResponse.json(
      { error: "Error al eliminar paquete" },
      { status: 500 }
    );
  }
}