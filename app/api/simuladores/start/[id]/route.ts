import { connectDB } from "@/app/utils/mongoose"
import Simulador from "@/models/Simulador"
import mongoose from "mongoose"
import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import Usuario from "@/models/Usuario"
import Pregunta from "@/models/Pregunta"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "ID inválido" }, { status: 400 })
    await connectDB()
    const { userId } = await auth()

    // El inicio y la retirada del banco se serializan escribiendo el mismo
    // simulador. Si coinciden, MongoDB reintenta la transacción; ninguna sesión
    // recibe IDs que puedan borrarse físicamente después de haberlos leído.
    return await mongoose.connection.transaction(async session => {
      const simulator = await Simulador.findById(id)
        .select("tiempo imagen titulo examen tipo _id bancoIniciado").session(session)
      if (!simulator) return NextResponse.json({ error: "Simulador no encontrado" }, { status: 404 })
      const esDiagnostico = simulator.tipo === "Diagnostico"
      if (!esDiagnostico && !userId)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

      const questions = await Pregunta.find({ simuladores: id, archivada: { $ne: true } })
        .select("_id contenidoHTML respuestas resumen").session(session)
      if (!questions.length)
        return NextResponse.json({ error: "Este simulador no tiene preguntas disponibles" }, { status: 409 })

      let user = null
      if (!esDiagnostico) {
        user = await Usuario.findOneAndUpdate({
          clerkId: userId,
          simuladoresCanjeados: { $elemMatch: {
            simuladorId: new mongoose.Types.ObjectId(id), uso_justo: { $gt: 0 }
          } }
        }, { $inc: { "simuladoresCanjeados.$.uso_justo": -1 } },
        { new: true, session }).select("_id simuladoresCanjeados")
        if (!user) return NextResponse.json({ error: "No tienes intentos disponibles" }, { status: 403 })
      }
      if (!simulator.bancoIniciado)
        await Simulador.updateOne({ _id: id }, { $set: { bancoIniciado: true } }, { session })

      const datos = simulator.toObject()
      delete datos.bancoIniciado
      return NextResponse.json({ simulator: datos, questions, totalQuestions: questions.length, user })
    }, { readConcern: { level: "snapshot" } })
  } catch (error) {
    console.error("Error al iniciar simulador:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
