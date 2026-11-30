type SimuladorCanjeado = {
  fecha: string;
  simuladorId: string;
  uso_justo: number;
};

export type Usuarios = {
  _id: string;
  clerkId: string;
  rol: string;
  simuladoresCanjeados: SimuladorCanjeado[];
  nombre?: string;
  estado?: string;
  edad?: number;
  createdAt?: string;
  updatedAt?: string;
};