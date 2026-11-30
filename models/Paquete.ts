import { EXAMENES } from "@/consts/options";
import mongoose, { Schema, models } from "mongoose";

const PaqueteSchema = new Schema(
  {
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

    categoria: {
      type: String,
      required: true,
      trim: true,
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

    precio: {
      type: Number,
      required: true,
      min: 0,
    },

    precio_descuento: {
      type: Number,
      default: null,
      min: 0,
    },

    imagen: {
      type: String,
      required: true,
    },

    simuladores: [
      {
        type: Schema.Types.ObjectId,
        ref: "Simulador",
      },
    ],

    totalPreguntas: {
      type: Number,
      default: 0,
      min: 0,
    },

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

    activo: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default models.Paquete ||
  mongoose.model("Paquete", PaqueteSchema);