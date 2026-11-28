
import { EXAMENES } from "@/consts/options";
import mongoose, { Schema, models } from "mongoose";

const GuiaSchema = new Schema(
  {
    // INFORMACIÓN GENERAL

    titulo: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    descripcion_corta: {
      type: String,
      required: true,
    },

    examen: {
      type: String,
      enum: EXAMENES,
      required: true,
    },

    categoria: {
      type: String,
      required: true,
      trim: true,
    },

    imagen: {
      type: String,
      required: true,
    },

    paginas: {
  type: Number,
  required: true,
  min: 1,
  validate: Number.isInteger,
},

    // PRECIOS

    precio: {
      type: Number,
      required: true,
      min: 0,
    },

    precio_descuento: {
      type: Number,
      min: 0,
      default: null,
    },

    // ARCHIVO PDF

    archivo: {
      type: String,
      required: true,
    },

    // DIAGNÓSTICO GRATUITO

    diagnostico: {
      visible: {
        type: Boolean,
        default: false,
      },
      simulador: {
        type: Schema.Types.ObjectId,
        ref: "Simulador",
        default: null,
      },
    },

    // CUADROS INFORMATIVOS

    cuadros_informativos: {
      visible: {
        type: Boolean,
        default: false,
      },
      items: [
        {
          color: {
            type: String,
            required: true,
          },
          titulo: {
            type: String,
            required: true,
          },
          texto: {
            type: String,
            required: true,
          },
        },
      ],
    },

    // ¿QUÉ INCLUYE LA GUÍA?

    incluye: {
      visible: {
        type: Boolean,
        default: false,
      },
      items: [
        {
          type: String,
        },
      ],
    },

    // SECCIONES LIBRES DE HTML

    secciones_html: {
      visible: {
        type: Boolean,
        default: false,
      },
      items: [
        {
          html: {
            type: String,
            required: true,
          },
          visible: {
            type: Boolean,
            default: true,
          },
        },
      ],
    },

    // SIMULADORES ASOCIADOS A LA COMPRA

    simuladores: [
      {
        type: Schema.Types.ObjectId,
        ref: "Simulador",
      },
    ],

    mostrar_simuladores: {
      type: Boolean,
      default: false,
    },

    // PREGUNTAS FRECUENTES

    preguntas_frecuentes: {
      visible: {
        type: Boolean,
        default: false,
      },
      items: [
        {
          pregunta: {
            type: String,
            required: true,
          },
          respuesta: {
            type: String,
            required: true,
          },
        },
      ],
    },

    // ESTADO DE PUBLICACIÓN

    activo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default models.Guia ||
  mongoose.model("Guia", GuiaSchema);
