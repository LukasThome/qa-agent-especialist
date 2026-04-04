/**
 * Endpoint TEMPORÁRIO de diagnóstico — REMOVER após identificar o erro.
 * Testa a query que o PrismaAdapter executa durante o callback do Google OAuth.
 */
import { prisma } from "@/lib/prisma"

export async function GET() {
  const results: Record<string, unknown> = {}

  // 1. Testa conexão básica (MongoDB ping)
  try {
    await prisma.$runCommandRaw({ ping: 1 })
    results.ping = "ok"
  } catch (e) {
    results.ping = { error: String(e) }
  }

  // 2. Testa leitura de User (mesma query que getUserByAccount usa via include)
  try {
    await prisma.user.findFirst({ select: { id: true, email: true } })
    results.userFindFirst = "ok"
  } catch (e) {
    results.userFindFirst = {
      name: (e as Error).name,
      message: (e as Error).message,
      code: (e as { code?: string }).code,
    }
  }

  // 3. Testa leitura de Account com include user (exatamente o que getUserByAccount faz)
  try {
    await prisma.account.findFirst({ include: { user: true } })
    results.accountFindFirst = "ok"
  } catch (e) {
    results.accountFindFirst = {
      name: (e as Error).name,
      message: (e as Error).message,
      code: (e as { code?: string }).code,
    }
  }

  return Response.json(results)
}
