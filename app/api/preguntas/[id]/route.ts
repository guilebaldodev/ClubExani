import { NextResponse } from "next/server"
import { esAdmin } from "@/app/panel-de-control/preguntas/json/datos"
import { retirarSeleccion } from "@/app/panel-de-control/preguntas/json/banco"
import { idValido, Conflicto } from "@/app/panel-de-control/preguntas/json/banco-plan"
import { revalidatePath } from "next/cache"

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await esAdmin())) return NextResponse.json({ error: "Sin permiso" }, { status: 403 })
    const { id } = await params
    if (!idValido(id)) return NextResponse.json({ error: "ID inválido" }, { status: 400 })
    await retirarSeleccion([id])
    revalidatePath("/panel-de-control/preguntas/json", "layout")
    revalidatePath("/panel-de-control/simuladores")
    revalidatePath("/simuladores", "layout")
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Conflicto ? e.message : "Error al eliminar pregunta" }, { status: e instanceof Conflicto ? 409 : 500 })
  }
}
