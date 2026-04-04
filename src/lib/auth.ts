import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"
import { authConfig } from "./auth.config"
import type { Plan } from "@/generated/prisma/client"

const {
  handlers,
  auth: _auth,
  signIn,
  signOut,
} = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  logger: {
    error(error: Error) {
      const cause = (error as { cause?: unknown }).cause
      console.error("[AUTH_ERROR]", error.message, JSON.stringify(cause))
    },
  },
})

/**
 * Auth wrapper com suporte a DEV_USER_EMAIL.
 * Quando DEV_USER_EMAIL está definido em desenvolvimento, retorna uma sessão
 * mock sem precisar do Google OAuth ou do banco de dados.
 *
 * Uso: `const session = await auth()` — funciona em Server Components e Route Handlers.
 */
const DEV_EMAIL = process.env.DEV_USER_EMAIL
const DEV_NAME = process.env.DEV_USER_NAME ?? "Dev User"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function auth(): Promise<any> {
  if (process.env.NODE_ENV === "development" && DEV_EMAIL) {
    return {
      user: {
        id: "dev-user-id",
        name: DEV_NAME,
        email: DEV_EMAIL,
        image: null,
        plan: "FREE" as Plan,
      },
      expires: "9999-12-31",
    }
  }
  return _auth()
}

export { handlers, signIn, signOut }
