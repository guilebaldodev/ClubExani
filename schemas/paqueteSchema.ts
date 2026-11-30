import { z } from "zod";
import { EXAMENES } from "@/consts/options";

const EXAMENES_TUPLE = [...EXAMENES] as [string, ...string[]];

export const paqueteSchema = z.object({
  titulo: z.string().trim().min(1, "El título es obligatorio"),

  slug: z.string()
    .trim()
    .min(1, "El slug es obligatorio")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "El slug no es válido"
    ),

  categoria: z.string().trim().min(1, "La categoría es obligatoria"),

  descripcion: z.string().min(1, "La descripción es obligatoria"),

  examen: z.enum(EXAMENES_TUPLE),

  precio: z.number().min(0, "El precio debe ser mayor o igual a 0"),

  precio_descuento: z.number()
    .min(0, "El precio de descuento no puede ser negativo")
    .nullable()
    .default(null),

  imagen: z.string().min(1, "La imagen es obligatoria"),

  simuladores: z.array(
    z.string().regex(/^[a-fA-F0-9]{24}$/, "ID de simulador inválido")
  ).default([]),

  totalPreguntas: z.number()
    .int()
    .min(0, "Total de preguntas inválido")
    .default(0),

  cuadros_informativos: z.object({
    visible: z.boolean().default(false),
    items: z.array(
      z.object({
        color: z.string().min(1, "El color es obligatorio"),
        titulo: z.string().min(1, "El título es obligatorio"),
        texto: z.string().min(1, "El texto es obligatorio"),
      })
    ).default([]),
  }).default({
    visible: false,
    items: [],
  }),

  incluye: z.object({
    visible: z.boolean().default(false),
    items: z.array(
      z.string().min(1, "El contenido es obligatorio")
    ).default([]),
  }).default({
    visible: false,
    items: [],
  }),

  secciones_html: z.object({
    visible: z.boolean().default(false),
    items: z.array(
      z.object({
        html: z.string().min(1, "El contenido HTML es obligatorio"),
        visible: z.boolean().default(true),
      })
    ).default([]),
  }).default({
    visible: false,
    items: [],
  }),

  preguntas_frecuentes: z.object({
    visible: z.boolean().default(false),
    items: z.array(
      z.object({
        pregunta: z.string().min(1, "La pregunta es obligatoria"),
        respuesta: z.string().min(1, "La respuesta es obligatoria"),
      })
    ).default([]),
  }).default({
    visible: false,
    items: [],
  }),

  activo: z.boolean().default(false),

}).refine(
  (data) =>
    data.precio_descuento === null ||
    data.precio_descuento < data.precio,
  {
    message: "El precio de descuento debe ser menor al precio regular",
    path: ["precio_descuento"],
  }
);