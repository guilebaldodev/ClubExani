// types/paquete.ts

export type Paquete = {
  _id: string;

  titulo: string;
  slug: string;
  categoria: string;
  descripcion: string;

  examen: string;

  precio: number;
  precio_descuento: number | null;

  imagen: string;

  simuladores: string[];

  totalPreguntas: number;

  cuadros_informativos: {
    visible: boolean;
    items: {
      color: string;
      titulo: string;
      texto: string;
    }[];
  };

  incluye: {
    visible: boolean;
    items: string[];
  };

  secciones_html: {
    visible: boolean;
    items: {
      html: string;
      visible: boolean;
    }[];
  };

  preguntas_frecuentes: {
    visible: boolean;
    items: {
      pregunta: string;
      respuesta: string;
    }[];
  };

  activo: boolean;

  createdAt?: string;
  updatedAt?: string;
};