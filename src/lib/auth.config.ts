/**
 * Configuração do NextAuth compatível com Edge Runtime.
 * NÃO importar Prisma aqui — este arquivo é usado pelo proxy.ts (middleware).
 */
import type { NextAuthConfig } from "next-auth"
import Google from "next-auth/providers/google"

export const authConfig = {
  debug: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    session({ session, token }) {
      session.user.id = (token.sub as string) ?? ""
      session.user.plan = ((token.plan as string) ??
        "FREE") as import("@/generated/prisma/client").Plan
      return session
    },
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id
        token.plan = (user as { plan?: string }).plan ?? "FREE"
      }
      return token
    },
  },
} satisfies NextAuthConfig
