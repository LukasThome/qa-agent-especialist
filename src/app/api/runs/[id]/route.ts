import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import type { RunDetailDto, ItemResultDto } from "@/lib/checklists"

function toRunDetailDto(
  run: {
    id: string
    templateId: string
    title: string
    category: string
    itemCount: number
    itemResults: { itemId: string; state: string; note: string | null }[]
    completedAt: Date | null
    createdAt: Date
    updatedAt: Date
  },
  items: { id: string; content: string; order: number; steps: string[] }[]
): RunDetailDto {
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
    items: items.map((i) => ({
      id: i.id,
      content: i.content,
      order: i.order,
      steps: i.steps,
    })),
    itemResults: run.itemResults.map((r) => ({
      itemId: r.itemId,
      state: r.state as "passed" | "failed",
      note: r.note ?? undefined,
    })),
  }
}

// GET /api/runs/[id]
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const run = await prisma.userChecklist.findUnique({ where: { id } })

    if (!run || run.userId !== session.user.id) {
      return Response.json({ error: "Not found" }, { status: 404 })
    }

    const template = await prisma.template.findUnique({
      where: { id: run.templateId },
      select: { items: true },
    })

    const items = (template?.items ?? [])
      .slice()
      .sort((a, b) => a.order - b.order)

    return Response.json(toRunDetailDto(run, items))
  } catch {
    if (process.env.NODE_ENV === "development") {
      const { DEV_TEMPLATE_DETAILS } = await import("@/lib/dev-fixtures")
      const firstKey = Object.keys(DEV_TEMPLATE_DETAILS)[0]
      const tpl = DEV_TEMPLATE_DETAILS[firstKey]
      const mockRun: RunDetailDto = {
        id,
        templateId: tpl.id,
        title: tpl.title,
        category: tpl.category,
        itemCount: tpl.itemCount,
        passedCount: 0,
        failedCount: 0,
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        items: tpl.items,
        itemResults: [],
      }
      return Response.json(mockRun)
    }
    return Response.json({ error: "Service unavailable" }, { status: 503 })
  }
}

// PATCH /api/runs/[id] — save item results + optional completedAt
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body) {
    return Response.json({ error: "Invalid body" }, { status: 400 })
  }

  const itemResults: ItemResultDto[] = Array.isArray(body.itemResults)
    ? body.itemResults
    : []
  const complete: boolean = body.complete === true

  try {
    const existing = await prisma.userChecklist.findUnique({ where: { id } })
    if (!existing || existing.userId !== session.user.id) {
      return Response.json({ error: "Not found" }, { status: 404 })
    }

    const updated = await prisma.userChecklist.update({
      where: { id },
      data: {
        itemResults: itemResults.map((r) => ({
          itemId: r.itemId,
          state: r.state,
          note: r.note ?? null,
        })),
        completedAt: complete
          ? (existing.completedAt ?? new Date())
          : existing.completedAt,
      },
    })

    return Response.json({
      id: updated.id,
      passedCount: updated.itemResults.filter((r) => r.state === "passed")
        .length,
      failedCount: updated.itemResults.filter((r) => r.state === "failed")
        .length,
      completedAt: updated.completedAt?.toISOString() ?? null,
      updatedAt: updated.updatedAt.toISOString(),
    })
  } catch {
    if (process.env.NODE_ENV === "development") {
      return Response.json({ id, updatedAt: new Date().toISOString() })
    }
    return Response.json({ error: "Service unavailable" }, { status: 503 })
  }
}
