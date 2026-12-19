import { NextResponse } from "next/server"
import { esAdmin } from "@/app/panel-de-control/preguntas/json/datos"
import { retirarSeleccion } from "@/app/panel-de-control/preguntas/json/banco"
import { Conflicto } from "@/app/panel-de-control/preguntas/json/banco-plan"
import { revalidatePath } from "next/cache"

export async function POST(req: Request) {
  try {
    if (!(await esAdmin())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 })
    const data = await req.json()
    if (data?.confirmacion !== "ELIMINAR")
      return NextResponse.json({ error: "Confirma la eliminación." }, { status: 400 })
    const eliminadas = await retirarSeleccion(data.questionIds, data.simulatorId)
    revalidatePath("/panel-de-control/preguntas/json", "layout")
    revalidatePath("/panel-de-control/simuladores")
    revalidatePath("/simuladores", "layout")
    return NextResponse.json({ ok: true, eliminadas })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Conflicto ? e.message : "No se pudo confirmar la eliminación. Recarga y revisa las preguntas." }, { status: e instanceof Conflicto ? 409 : 500 })
  }
}
