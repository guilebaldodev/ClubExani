import { auth } from "@clerk/nextjs/server"
import { connectDB } from "@/app/utils/mongoose"
import Usuario from "@/models/Usuario"
import { AREAS_POR_EXAMEN } from "@/consts/options"

export async function esAdmin() {
  const { userId } = await auth()
  if (!userId) return false
  await connectDB()
  return Boolean(await Usuario.exists({ clerkId: userId, rol: "admin" }))
}

export function areas(examen: string): string[] {
  return AREAS_POR_EXAMEN[examen as keyof typeof AREAS_POR_EXAMEN] ?? []
}
