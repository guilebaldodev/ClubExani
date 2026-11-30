// types/simulador.ts

export type SelectOption = {
  value: string;
  label: string;
};

export type Simulador = {
  _id: string;

  // INFORMACIÓN GENERAL

  titulo: string;
  slug: string;
  descripcion: string;
  examen: string;
  categoria: string;
  tipo: string;
  imagen: string;

  // CONFIGURACIÓN DEL SIMULADOR

  contador: number;
  totalPreguntas: number;
  uso_justo: number;
  tiempo: number;

  // PRECIOS

  precio: number;
  precio_descuento: number | null;

  // CUADROS INFORMATIVOS

  cuadros_informativos: {
    visible: boolean;
    items: {
      _id?: string;
      color: string;
      titulo: string;
      texto: string;
    }[];
  };

  // ¿QUÉ INCLUYE EL SIMULADOR?

  incluye: {
    visible: boolean;
    items: string[];
  };

  // SECCIONES LIBRES DE HTML

  secciones_html: {
    visible: boolean;
    items: {
      _id?: string;
      html: string;
      visible: boolean;
    }[];
  };

  // GUÍAS QUE INCLUYEN ESTE SIMULADOR

  mostrar_guias: boolean;

  // PREGUNTAS FRECUENTES

  preguntas_frecuentes: {
    visible: boolean;
    items: {
      _id?: string;
      pregunta: string;
      respuesta: string;
    }[];
  };

  // ESTADO DE PUBLICACIÓN

  activo: boolean;
};