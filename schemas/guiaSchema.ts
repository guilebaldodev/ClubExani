
import { z } from "zod";
import { EXAMENES } from "@/consts/options";

// Validación de identificadores de MongoDB
const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Identificador inválido");

// Validación de contenido de ReactQuill
const richTextSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;|&#160;/g, " ")
        .trim().length > 0,
    "El contenido es obligatorio"
  );

export const guiaSchema = z
  .object({
    // INFORMACIÓN GENERAL

    titulo: z
      .string()
      .trim()
      .min(1, "El título es obligatorio"),

    slug: z
      .string()
      .trim()
      .min(1, "El slug es obligatorio")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Utiliza letras minúsculas, números y guiones"
      ),

    descripcion_corta: richTextSchema,

    examen: z
      .string()
      .refine(
        (value) => EXAMENES.includes(value as never),
        "Selecciona un examen válido"
      ),

    categoria: z
      .string()
      .trim()
      .min(1, "La categoría es obligatoria"),

    imagen: z
      .string()
      .trim()
      .url("Introduce una URL válida para la portada"),

      paginas: z
  .number()
  .int("El número de páginas debe ser un entero")
  .min(1, "La guía debe tener al menos una página"),

    // PRECIOS

    precio: z
      .number()
      .finite("Introduce un precio válido")
      .min(0, "El precio no puede ser negativo"),

    precio_descuento: z
      .number()
      .finite("Introduce un precio válido")
      .min(0, "El precio no puede ser negativo")
      .nullable(),

    // ARCHIVO PDF

    archivo: z
      .string()
      .trim()
      .min(1, "La ruta del PDF es obligatoria")
      .refine(
        (value) => value.toLowerCase().endsWith(".pdf"),
        "El archivo debe ser un PDF"
      ),

    // DIAGNÓSTICO GRATUITO

    diagnostico: z.object({
      visible: z.boolean(),
      simulador: objectIdSchema.nullable(),
    }),

    // CUADROS INFORMATIVOS

    cuadros_informativos: z.object({
      visible: z.boolean(),

      items: z.array(
        z.object({
          color: z
            .string()
            .regex(
              /^#[0-9a-fA-F]{6}$/,
              "Selecciona un color válido"
            ),

          titulo: z
            .string()
            .trim()
            .min(1, "El título es obligatorio"),

          texto: richTextSchema,
        })
      ),
    }),

    // ¿QUÉ INCLUYE LA GUÍA?

    incluye: z.object({
      visible: z.boolean(),

      items: z.array(
        z
          .string()
          .trim()
          .min(1, "El texto es obligatorio")
      ),
    }),

    // SECCIONES LIBRES DE HTML

    secciones_html: z.object({
      visible: z.boolean(),

      items: z.array(
        z.object({
          html: z
            .string()
            .trim()
            .min(1, "El contenido HTML es obligatorio"),

          visible: z.boolean(),
        })
      ),
    }),

    // SIMULADORES ASOCIADOS

    simuladores: z.array(objectIdSchema),

    mostrar_simuladores: z.boolean(),

    // PREGUNTAS FRECUENTES

    preguntas_frecuentes: z.object({
      visible: z.boolean(),

      items: z.array(
        z.object({
          pregunta: z
            .string()
            .trim()
            .min(1, "La pregunta es obligatoria"),

          respuesta: z
            .string()
            .trim()
            .min(1, "La respuesta es obligatoria"),
        })
      ),
    }),

    // ESTADO DE PUBLICACIÓN

    activo: z.boolean(),
  })
  .superRefine((data, ctx) => {
    // Validar precio con descuento
    if (
      data.precio_descuento !== null &&
      data.precio_descuento >= data.precio
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["precio_descuento"],
        message: "El descuento debe ser menor al precio original",
      });
    }

    // Validar diagnóstico visible
    if (
      data.diagnostico.visible &&
      !data.diagnostico.simulador
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["diagnostico", "simulador"],
        message: "Selecciona un simulador de diagnóstico",
      });
    }
  });

export type GuiaFormValues = z.infer<typeof guiaSchema>;
