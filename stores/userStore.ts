import { Simulador } from "@/types";
import { create } from "zustand";

export type SimuladorCanjeado = {
  fecha: string;
  simuladorId: Simulador;
  uso_justo: number;
};

export type UsuarioData = {
  clerkId: string;
  email: string;
  nombre: string;
  estado: string;
  edad: number;
  rol: string;
  simuladoresCanjeados: SimuladorCanjeado[];
};

export type UsuarioStore = UsuarioData & {
  setUser: (user: UsuarioData) => void;
  updateUsoJusto: (id: string, nuevoUso: number) => void;
  resetUser: () => void;
};

const initialState: UsuarioData = {
  clerkId: "",
  email: "",
  nombre: "",
  estado: "",
  edad: 0,
  rol: "",
  simuladoresCanjeados: [],
};

export const useUserStore = create<UsuarioStore>((set) => ({
  ...initialState,

  setUser: (user) =>
    set({
      clerkId: user.clerkId,
      email: user.email,
      nombre: user.nombre,
      estado: user.estado,
      edad: user.edad,
      rol: user.rol,
      simuladoresCanjeados: user.simuladoresCanjeados ?? [],
    }),

  updateUsoJusto: (id, nuevoUso) =>
    set((state) => ({
      simuladoresCanjeados: state.simuladoresCanjeados.map((s) =>
        s.simuladorId?._id === id
          ? { ...s, uso_justo: nuevoUso }
          : s
      ),
    })),

  resetUser: () => set(initialState),
}));