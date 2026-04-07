import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  toUserTemplateDto,
  toUserTemplateDetailDto,
} from "@/lib/user-template-mapper"
import type { UserTemplateItemInput } from "@/lib/checklists"

// GET /api/user-templates — list current user's templates
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const templates = await prisma.userTemplate.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
    })
    return NextResponse.json(templates.map(toUserTemplateDto))
  } catch {
    if (process.env.NODE_ENV === "development") {
      return NextResponse.json([])
    }
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 })
  }
}

// POST /api/user-templates — create from scratch or fork
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { title, description, category, items, sourceId } = body as {
    title: string
    description?: string
    category: string
    items: UserTemplateItemInput[]
    sourceId?: string
  }

  if (!title?.trim() || !category?.trim() || !Array.isArray(items)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
  }

  try {
    const created = await prisma.userTemplate.create({
      data: {
        userId: session.user.id,
        title: title.trim(),
        description: description?.trim() ?? null,
        category: category.trim(),
        sourceId: sourceId ?? null,
        items: items.map((item, i) => ({
          id: crypto.randomUUID(),
          content: item.content.trim(),
          order: i + 1,
          steps: item.steps.filter((s) => s.trim()),
        })),
      },
    })
    return NextResponse.json(toUserTemplateDetailDto(created), { status: 201 })
  } catch {
    if (process.env.NODE_ENV === "development") {
      // Dev fallback: return a mock with a fake id so the redirect works
      const mockId = `dev-ut-${Date.now()}`
      return NextResponse.json(
        {
          id: mockId,
          title: title.trim(),
          description: description?.trim() ?? null,
          category: category.trim(),
          itemCount: items.length,
          sourceId: sourceId ?? null,
          items: items.map((item, i) => ({
            id: crypto.randomUUID(),
            content: item.content.trim(),
            order: i + 1,
            steps: item.steps.filter((s) => s.trim()),
          })),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        { status: 201 }
      )
    }
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 })
  }
}
