import mongoose from "mongoose";
import { once } from "node:events";

const { connection } = mongoose;
const state = Symbol.for("simulandum.mongodb.connection");

// Compartir el intento solo entre solicitudes de la misma conexión.
if (!connection[state]) {
  connection[state] = { pending: null };
  for (const event of ["connected", "disconnected", "reconnected"]) {
    connection.on(event, () => {
      console.info("[MongoDB]", event, { readyState: connection.readyState });
    });
  }
  connection.on("error", (error) => {
    console.error("[MongoDB] error", { name: error.name, code: error.code });
  });
}
const cache = connection[state];

async function ensureConnected() {
  const start = Date.now();
  const initialState = connection.readyState;
  try {
    if (connection.readyState === 3) {
      await once(connection, "close", { signal: AbortSignal.timeout(10000) });
    }
    if (connection.readyState === 2) {
      await connection.asPromise();
    } else if (connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI, {
        dbName: process.env.MONGODB_DB || undefined,
      });
    }
    if (connection.readyState !== 1) {
      throw new Error("MongoDB no está conectado");
    }
    console.info("[MongoDB] conexión disponible", {
      initialState, durationMs: Date.now() - start,
    });
  } catch (error) {
    console.error("[MongoDB] fallo de conexión", {
      initialState, readyState: connection.readyState,
      durationMs: Date.now() - start, name: error?.name, code: error?.code,
    });
    throw error;
  }
}

export async function connectDB() {
  if (cache.pending) return cache.pending;
  if (connection.readyState === 1) return;

  cache.pending = ensureConnected().finally(() => {
    cache.pending = null;
  });
  return cache.pending;
}
