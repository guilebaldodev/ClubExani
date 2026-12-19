import { EXAMENES } from "@/consts/options";
import mongoose, { Schema, models } from "mongoose";

const SimuladorSchema = new Schema(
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

    descripcion: {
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

    tipo: {
      type: String,
      enum: ["Completo", "Diagnostico", "Parcial"],
      required: true,
    },

    imagen: {
      type: String,
      required: true,
    },

    // CONFIGURACIÓN DEL SIMULADOR

    // Se marca al entregar un examen; impide borrar documentos que puedan estar en uso.
    bancoIniciado: { type: Boolean, default: false },

    contador: {
      type: Number,
      default: 0,
    },

    totalPreguntas: {
      type: Number,
      default: 0,
    },

    uso_justo: {
      type: Number,
      required: true,
    },

    tiempo: {
      type: Number,
      required: true,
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

    // ¿QUÉ INCLUYE EL SIMULADOR?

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

    // GUÍAS QUE INCLUYEN ESTE SIMULADOR

    mostrar_guias: {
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
  {
    timestamps: true,
  }
);

export default models.Simulador ||
  mongoose.model("Simulador", SimuladorSchema);
