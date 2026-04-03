import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { RunDto } from "@/lib/checklists"

function toRunDto(run: {
  id: string
  templateId: string
  title: string
  category: string
  itemCount: number
  itemResults: { state: string }[]
  completedAt: Date | null
  createdAt: Date
  updatedAt: Date
}): RunDto {
  return {
    id: run.id,
    templateId: run.templateId,
    title: run.title,
    category: run.category,
    itemCount: run.itemCount,
    passedCount: run.itemResults.filter((r) => r.state === "passed").length,
    failedCount: run.itemResults.filter((r) => r.state === "failed").length,
    completedAt: run.completedAt?.toISOString() ?? null,
    createdAt: run.createdAt.toISOString(),
    updatedAt: run.updatedAt.toISOString(),
  }
}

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

// POST /api/runs — create a new run from a template
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const templateId: string | undefined = body?.templateId
  if (!templateId) {
    return Response.json({ error: "templateId required" }, { status: 400 })
  }

  try {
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
