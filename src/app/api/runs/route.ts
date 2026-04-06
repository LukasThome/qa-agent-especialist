import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { toRunDto } from "@/lib/run-mapper"
import type { RunDto } from "@/lib/checklists"

// GET /api/runs — list user's runs (most recent first)
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const runs = await prisma.userChecklist.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
    })

    return Response.json(runs.map(toRunDto))
  } catch {
    if (process.env.NODE_ENV === "development") {
      return Response.json([])
    }
    return Response.json({ error: "Service unavailable" }, { status: 503 })
  }
}

// POST /api/runs — create a new run from a system template or user template
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const templateId: string | undefined = body?.templateId
  const userTemplateId: string | undefined = body?.userTemplateId

  if (!templateId && !userTemplateId) {
    return Response.json(
      { error: "templateId or userTemplateId required" },
      { status: 400 }
    )
  }

  try {
    if (userTemplateId) {
      const userTemplate = await prisma.userTemplate.findUnique({
        where: { id: userTemplateId },
      })

      if (!userTemplate || userTemplate.userId !== session.user.id) {
        return Response.json(
          { error: "User template not found" },
          { status: 404 }
        )
      }

      const run = await prisma.userChecklist.create({
        data: {
          userId: session.user.id,
          userTemplateId: userTemplate.id,
          title: userTemplate.title,
          category: userTemplate.category,
          itemCount: userTemplate.items.length,
          itemResults: [],
        },
      })

      return Response.json(toRunDto(run), { status: 201 })
    }

    // system template
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      select: { id: true, title: true, category: true, items: true },
    })

    if (!template) {
      return Response.json({ error: "Template not found" }, { status: 404 })
    }

    const run = await prisma.userChecklist.create({
      data: {
        userId: session.user.id,
        templateId: template.id,
        title: template.title,
        category: template.category,
        itemCount: template.items.length,
        itemResults: [],
      },
    })

    return Response.json(toRunDto(run), { status: 201 })
  } catch {
    if (process.env.NODE_ENV === "development") {
      const { DEV_TEMPLATES } = await import("@/lib/dev-fixtures")
      const tpl =
        DEV_TEMPLATES.find((t) => t.id === templateId) ?? DEV_TEMPLATES[0]
      const mockRun: RunDto = {
        id: `dev-run-${Date.now()}`,
        templateId: tpl.id,
        title: tpl.title,
        category: tpl.category,
        itemCount: tpl.itemCount,
        passedCount: 0,
        failedCount: 0,
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      return Response.json(mockRun, { status: 201 })
    }
    return Response.json({ error: "Service unavailable" }, { status: 503 })
  }
}
