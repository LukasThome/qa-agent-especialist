import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { TemplateDetailDto } from "@/lib/checklists"

export const revalidate = 3600

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const template = await prisma.template.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        locale: true,
        items: true,
      },
    })

    if (!template) {
      return Response.json({ error: "Not found" }, { status: 404 })
    }

    const dto: TemplateDetailDto = {
      id: template.id,
      title: template.title,
      description: template.description,
      category: template.category,
      itemCount: template.items.length,
      locale: template.locale,
      items: template.items
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((item) => ({
          id: item.id,
          content: item.content,
          order: item.order,
          steps: item.steps,
        })),
    }

    return Response.json(dto)
  } catch {
    if (process.env.NODE_ENV === "development") {
      const { DEV_TEMPLATE_DETAILS, DEV_TEMPLATES } =
        await import("@/lib/dev-fixtures")
      const detail =
        DEV_TEMPLATE_DETAILS[id] ?? DEV_TEMPLATE_DETAILS[DEV_TEMPLATES[0].id]
      return Response.json(detail)
    }
    return Response.json({ error: "Service unavailable" }, { status: 503 })
  }
}
