import { connectDB } from "@/app/utils/mongoose";
import { paqueteSchema } from "@/schemas/paqueteSchema";
import { NextResponse } from "next/server";
import Paquete from "@/models/Paquete";
import Simulador from "@/models/Simulador";

export async function POST(req: Request) {
  try {
    await connectDB();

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

    // Verificar que el slug sea único
    const slugExistente = await Paquete.exists({
      slug: data.slug,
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

    // Consultar los simuladores asociados
    const simuladores = await Simulador.find({
      _id: { $in: simuladoresIds },
    })
      .select("_id totalPreguntas activo")
      .lean();

    // Verificar que todos los simuladores existan
    if (simuladores.length !== simuladoresIds.length) {
      return NextResponse.json(
        { error: "Uno o más simuladores no existen" },
        { status: 400 }
      );
    }

    // Validar los paquetes activos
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

    // Crear paquete
    const newPaquete = new Paquete({
      ...data,
      simuladores: simuladoresIds,
      totalPreguntas,
    });

    const saved = await newPaquete.save();

    return NextResponse.json(saved, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear paquete:", error);

    if (error?.code === 11000) {
      return NextResponse.json(
        { error: "Ya existe un paquete con este slug" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const query: Record<string, any> = {};

    const titulo = searchParams.get("titulo");
    const examen = searchParams.get("examen");
    const categoria = searchParams.get("categoria");
    const activo = searchParams.get("activo");

    // Búsqueda por título
    if (titulo?.trim()) {
      const escapedTitulo = titulo
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      query.titulo = {
        $regex: escapedTitulo,
        $options: "i",
      };
    }

    // Filtro por examen
    if (examen && examen !== "Todos") {
      query.examen = examen;
    }

    // Filtro por categoría
    if (categoria && categoria !== "Todas") {
      query.categoria = categoria;
    }

    // Filtro por estado
    if (activo === "true" || activo === "false") {
      query.activo = activo === "true";
    }

    // Paginación
    const page = Math.max(
      1,
      parseInt(searchParams.get("page") || "1", 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(
        1,
        parseInt(searchParams.get("limit") || "10", 10) || 10
      )
    );

    const skip = (page - 1) * limit;

    const [total, paquetes] = await Promise.all([
      Paquete.countDocuments(query),

      Paquete.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    return NextResponse.json({
      paquetes,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error al obtener paquetes:", error);

    return NextResponse.json(
      { error: "Error al obtener paquetes" },
      { status: 500 }
    );
  }
}