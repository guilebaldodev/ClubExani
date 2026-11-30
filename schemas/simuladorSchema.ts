import { EXAMENES, tipoOptions } from "@/consts/options";
import { z } from "zod";

export const simuladorSchema = z.object({

  // INFORMACIÓN GENERAL

  titulo: z.string({
    required_error: "El título es requerido",
  }).trim().min(1, "El título no puede estar vacío"),

  slug: z.string({
    required_error: "El slug es requerido",
  })
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "El slug solo puede contener letras minúsculas, números y guiones"
    ),

  descripcion: z.string({
    required_error: "La descripción es requerida",
  }).trim().min(1, "La descripción no puede estar vacía"),

  examen: z.enum(EXAMENES),

  categoria: z.string({
    required_error: "La categoría es requerida",
  }).trim().min(1, "La categoría no puede estar vacía"),

  tipo: z.enum(
    tipoOptions.map((op) => op.value) as [string, ...string[]],
    { required_error: "El tipo es requerido" }
  ),

  imagen: z.string({
    required_error: "La imagen es requerida",
  }).url("Debe ser una URL válida"),

  // CONFIGURACIÓN DEL SIMULADOR

  totalPreguntas: z.number()
    .int()
    .nonnegative()
    .optional(),

  tiempo: z.number({
    required_error: "El tiempo es requerido",
  }).min(1, "El tiempo debe ser mayor a 0"),

  uso_justo: z.number({
    required_error: "Los intentos son requeridos",
  })
    .int("Los intentos deben ser un número entero")
    .nonnegative("Los intentos no pueden ser negativos"),

  // PRECIOS

  precio: z.number({
    required_error: "El precio es requerido",
  }).nonnegative("El precio no puede ser negativo"),

  precio_descuento: z.number()
    .nonnegative("El precio con descuento no puede ser negativo")
    .nullable()
    .default(null),

  // CUADROS INFORMATIVOS

  cuadros_informativos: z.object({
    visible: z.boolean().default(false),

    items: z.array(
      z.object({
        color: z.string().min(1, "El color es requerido"),
        titulo: z.string().trim().min(1, "El título es requerido"),
        texto: z.string().trim().min(1, "El texto es requerido"),
      })
    ).default([]),

  }).default({
    visible: false,
    items: [],
  }),

  // ¿QUÉ INCLUYE EL SIMULADOR?

  incluye: z.object({
    visible: z.boolean().default(false),

    items: z.array(
      z.string().trim().min(1, "El contenido es requerido")
    ).default([]),

  }).default({
    visible: false,
    items: [],
  }),

  // SECCIONES LIBRES DE HTML

  secciones_html: z.object({
    visible: z.boolean().default(false),

    items: z.array(
      z.object({
        html: z.string().trim().min(1, "El contenido HTML es requerido"),
        visible: z.boolean().default(true),
      })
    ).default([]),

  }).default({
    visible: false,
    items: [],
  }),

  // GUÍAS QUE INCLUYEN ESTE SIMULADOR

  mostrar_guias: z.boolean().default(false),

  // PREGUNTAS FRECUENTES

  preguntas_frecuentes: z.object({
    visible: z.boolean().default(false),

    items: z.array(
      z.object({
        pregunta: z.string().trim().min(1, "La pregunta es requerida"),
        respuesta: z.string().trim().min(1, "La respuesta es requerida"),
      })
    ).default([]),

  }).default({
    visible: false,
    items: [],
  }),

  // ESTADO DE PUBLICACIÓN

  activo: z.boolean().default(false),

}).refine(
  (data) =>
    data.precio_descuento === null ||
    data.precio_descuento < data.precio,
  {
    message: "El precio con descuento debe ser menor al precio normal",
    path: ["precio_descuento"],
  }
);