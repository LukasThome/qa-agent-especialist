import type { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { filterByCategory, type TemplateDto } from "@/lib/checklists"

// Templates are static data — revalidate every hour
export const revalidate = 3600

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const category = request.nextUrl.searchParams.get("category")

  try {
    const templates = await prisma.template.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        locale: true,
        items: true,
      },
      orderBy: { createdAt: "asc" },
    })

    const dtos: TemplateDto[] = templates.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      category: t.category,
      itemCount: t.items.length,
      locale: t.locale,
    }))

    return Response.json(filterByCategory(dtos, category))
  } catch {
    if (process.env.NODE_ENV === "development") {
      const { DEV_TEMPLATES } = await import("@/lib/dev-fixtures")
      return Response.json(filterByCategory(DEV_TEMPLATES, category))
    }
    return Response.json({ error: "Service unavailable" }, { status: 503 })
  }
}
