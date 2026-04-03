import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  formatCategory,
  CATEGORY_COLORS,
  type RunDetailDto,
} from "@/lib/checklists"
import { RunViewer } from "@/components/run-viewer"

interface Props {
  readonly params: Promise<{ id: string }>
}

export default async function RunPage({ params }: Props) {
  const { id } = await params
  const session = await auth()

  let dto: RunDetailDto

  try {
    const run = await prisma.userChecklist.findUnique({ where: { id } })

    if (!run || run.userId !== session?.user?.id) notFound()

    const template = await prisma.template.findUnique({
      where: { id: run.templateId },
      select: { items: true },
    })

    const items = (template?.items ?? [])
      .slice()
      .sort((a, b) => a.order - b.order)

    dto = {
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
  } catch {
    if (process.env.NODE_ENV !== "development")
      throw new Error("DB unavailable")
    const { DEV_TEMPLATE_DETAILS, DEV_TEMPLATES } =
      await import("@/lib/dev-fixtures")
    const tpl = DEV_TEMPLATE_DETAILS[DEV_TEMPLATES[0].id]
    dto = {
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
  }

  const colors = CATEGORY_COLORS[dto.category] ?? {
    badge: "bg-[#1a2d45] text-[#7a9bbc] border border-[#1a2d45]",
    border: "border-[#1a2d45]",
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <Link
        href={`/checklists/${dto.templateId}`}
        className="inline-flex items-center gap-1.5 text-sm text-[#7a9bbc] transition-colors hover:text-[#e8f4fd]"
      >
        <ArrowLeft size={16} />
        {dto.title}
      </Link>

      <div className="space-y-3">
        <span
          className={`inline-flex w-fit items-center rounded-md px-2 py-0.5 text-xs font-semibold ${colors.badge}`}
        >
          {formatCategory(dto.category)}
        </span>

        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold text-[#e8f4fd]">{dto.title}</h1>
          {dto.completedAt && (
            <span className="mt-1 flex-shrink-0 rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-semibold text-green-400">
              Concluído
            </span>
          )}
        </div>

        <p className="text-xs text-[#3d5a73]">
          {dto.itemCount} itens ·{" "}
          {new Date(dto.createdAt).toLocaleDateString("pt-BR")}
        </p>
      </div>

      <RunViewer run={dto} />
    </div>
  )
}
