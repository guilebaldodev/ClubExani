
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/app/utils/mongoose";
import Guia from "@/models/Guia";
import Simulador from "@/models/Simulador";
import { guiaSchema } from "@/schemas/guiaSchema";

// LISTAR GUÍAS

export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = req.nextUrl;

    const titulo = searchParams.get("titulo");
    const examen = searchParams.get("examen");
    const categoria = searchParams.get("categoria");
    const activo = searchParams.get("activo");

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

    const query: Record<string, unknown> = {};

    if (titulo) {
      query.titulo = {
        $regex: titulo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    if (examen) query.examen = examen;
    if (categoria) query.categoria = categoria;

    if (activo === "true" || activo === "false") {
      query.activo = activo === "true";
    }

    const [guias, total] = await Promise.all([
      Guia.find(query)
        .select(
          "_id titulo slug examen categoria imagen precio precio_descuento simuladores activo createdAt"
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Guia.countDocuments(query),
    ]);

    return NextResponse.json({
      guias,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });

  } catch (error) {
    console.error("Error al obtener guías:", error);

    return NextResponse.json(
      { error: "Error al obtener las guías" },
      { status: 500 }
    );
  }
}

// CREAR GUÍA

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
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

    const simuladoresIds = [
      ...new Set(data.simuladores),
    ];

    await connectDB();

    // Verificar slug

    const slugExistente = await Guia.exists({
      slug: data.slug,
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

    // Crear guía

    const guia = await Guia.create({
      ...data,
      simuladores: simuladoresIds,
    });

    return NextResponse.json(
      {
        message: "Guía creada correctamente",
        guia,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Error al crear guía:", error);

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
      { error: "Error al crear la guía" },
      { status: 500 }
    );
  }
}

