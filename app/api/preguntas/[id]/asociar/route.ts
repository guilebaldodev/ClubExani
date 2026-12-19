import { NextResponse } from "next/server"
import { POST as asignar } from "../../asignar-masivo/route"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { simulatorId } = await req.json()
    return asignar(new Request(req.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ simulatorId, questionIds: [id] })
    }))
  } catch {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
  }
}
