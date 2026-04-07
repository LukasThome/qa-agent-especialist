import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { toUserTemplateDetailDto } from "@/lib/user-template-mapper"
import type { UserTemplateItemInput } from "@/lib/checklists"

interface Params {
  params: Promise<{ id: string }>
}

// GET /api/user-templates/[id]
export async function GET(_req: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const template = await prisma.userTemplate.findUnique({ where: { id } })
    if (!template || template.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json(toUserTemplateDetailDto(template))
  } catch {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 })
  }
}

// PATCH /api/user-templates/[id] — update title, description, category, items
export async function PATCH(request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  const body = await request.json()
  const { title, description, category, items } = body as {
    title?: string
    description?: string
    category?: string
    items?: UserTemplateItemInput[]
  }

  try {
    const existing = await prisma.userTemplate.findUnique({ where: { id } })
    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    const updated = await prisma.userTemplate.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && {
          description: description.trim() || null,
        }),
        ...(category !== undefined && { category: category.trim() }),
        ...(items !== undefined && {
          items: items.map((item, i) => ({
            id: crypto.randomUUID(),
            content: item.content.trim(),
            order: i + 1,
            steps: item.steps.filter((s) => s.trim()),
          })),
        }),
      },
    })

    return NextResponse.json(toUserTemplateDetailDto(updated))
  } catch {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 })
  }
}

// DELETE /api/user-templates/[id]
export async function DELETE(_req: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const existing = await prisma.userTemplate.findUnique({ where: { id } })
    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    await prisma.userTemplate.delete({ where: { id } })
    return new NextResponse(null, { status: 204 })
  } catch {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 })
  }
}
