import { connectDB } from "@/app/utils/mongoose";
import { simuladorSchema } from "@/schemas/simuladorSchema";
import { NextResponse } from "next/server";
import Simulador from "@/models/Simulador";

// CREAR SIMULADOR

export async function POST(req: Request) {
  try {
    await connectDB();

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
    });

    if (existente) {
      return NextResponse.json(
        { error: "Ya existe un simulador con este slug" },
        { status: 409 }
      );
    }

    const newSimulator = new Simulador(parsed.data);
    const saved = await newSimulator.save();

    return NextResponse.json(saved, { status: 201 });

  } catch (error) {
    console.error("Error al crear simulador:", error);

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
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

// OBTENER SIMULADORES

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const query: Record<string, unknown> = {};

    // FILTROS

    const titulo = searchParams.get("titulo");
    const examen = searchParams.get("examen");
    const tipo = searchParams.get("tipo");
    const categoria = searchParams.get("categoria");
    const activo = searchParams.get("activo");

    if (titulo) {
      const tituloSeguro = titulo.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.titulo = {
        $regex: tituloSeguro,
        $options: "i",
      };
    }

    if (examen) {
      query.examen = examen;
    }

    if (tipo) {
      query.tipo = tipo;
    }

    if (categoria) {
      query.categoria = categoria;
    }

    if (activo === "true" || activo === "false") {
      query.activo = activo === "true";
    }

    // MODO OPCIONES PARA SELECTORES

    if (searchParams.get("options") === "true") {
      const simuladores = await Simulador.find(query)
        .select(
          "_id titulo slug examen categoria tipo precio precio_descuento imagen totalPreguntas activo"
        )
        .sort({ titulo: 1 })
        .lean();

      return NextResponse.json({
        simuladores,
      });
    }

    // MODO LISTADO PAGINADO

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

    const total = await Simulador.countDocuments(query);

    const simuladores = await Simulador.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json({
      simuladores,
      total,
      page,
      pages: Math.ceil(total / limit),
    });

  } catch (error) {
    console.error("Error al obtener simuladores:", error);

    return NextResponse.json(
      { error: "Error al obtener simuladores" },
      { status: 500 }
    );
  }
}