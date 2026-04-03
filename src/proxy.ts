import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth.config"

// Edge-safe auth — não usa Prisma, verifica JWT via NEXTAUTH_SECRET
const { auth } = NextAuth(authConfig)

const PROTECTED_ROUTES = ["/chat", "/checklists", "/perfil", "/dashboard"]
const PUBLIC_ROUTES = ["/login"]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  )
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname)

  // Em desenvolvimento com DEV_USER_EMAIL, todas as rotas passam
  if (process.env.NODE_ENV === "development" && process.env.DEV_USER_EMAIL) {
    if (isPublicRoute) {
      return NextResponse.redirect(new URL("/dashboard", request.nextUrl))
    }
    return NextResponse.next()
  }

  const session = await auth()

  if (isProtectedRoute && !session?.user) {
    return NextResponse.redirect(new URL("/login", request.nextUrl))
  }

  if (isPublicRoute && session?.user) {
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
