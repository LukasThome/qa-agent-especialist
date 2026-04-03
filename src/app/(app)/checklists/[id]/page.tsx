import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Play, CheckCircle, Clock } from "lucide-react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  formatCategory,
  CATEGORY_COLORS,
  type TemplateDetailDto,
  type RunDto,
} from "@/lib/checklists"
import { StartRunButton } from "@/components/start-run-button"

interface Props {
  params: Promise<{ id: string }>
}

export default async function ChecklistDetailPage({ params }: Props) {
  const { id } = await params
  const session = await auth()

  let dto: TemplateDetailDto
  let previousRuns: RunDto[] = []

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

    if (!template) notFound()

    dto = {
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

    if (session?.user?.id) {
      const runs = await prisma.userChecklist.findMany({
        where: { templateId: id, userId: session.user.id },
        orderBy: { updatedAt: "desc" },
        take: 10,
      })

      previousRuns = runs.map((r) => ({
        id: r.id,
        templateId: r.templateId,
        title: r.title,
        category: r.category,
        itemCount: r.itemCount,
        passedCount: r.itemResults.filter((x) => x.state === "passed").length,
        failedCount: r.itemResults.filter((x) => x.state === "failed").length,
        completedAt: r.completedAt?.toISOString() ?? null,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      }))
    }
  } catch {
    if (process.env.NODE_ENV !== "development")
      throw new Error("DB unavailable")
    const { DEV_TEMPLATE_DETAILS, DEV_TEMPLATES } =
      await import("@/lib/dev-fixtures")
    dto = DEV_TEMPLATE_DETAILS[id] ?? DEV_TEMPLATE_DETAILS[DEV_TEMPLATES[0].id]
  }

  const colors = CATEGORY_COLORS[dto.category] ?? {
    badge: "bg-[#1a2d45] text-[#7a9bbc] border border-[#1a2d45]",
    border: "border-[#1a2d45]",
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <Link
        href="/checklists"
        className="inline-flex items-center gap-1.5 text-sm text-[#7a9bbc] transition-colors hover:text-[#e8f4fd]"
      >
        <ArrowLeft size={16} />
        Checklists
      </Link>

      {/* Header */}
      <div className="space-y-3">
        <span
          className={`inline-flex w-fit items-center rounded-md px-2 py-0.5 text-xs font-semibold ${colors.badge}`}
        >
          {formatCategory(dto.category)}
        </span>

        <h1
          data-testid="template-title"
          className="text-2xl font-bold text-[#e8f4fd]"
        >
          {dto.title}
        </h1>

        {dto.description && (
          <p className="text-sm leading-relaxed text-[#7a9bbc]">
            {dto.description}
          </p>
        )}

        <p className="text-xs text-[#3d5a73]">{dto.itemCount} itens</p>
      </div>

      {/* Items preview */}
      <div className="space-y-2">
        <p className="text-xs font-medium tracking-wider text-[#3d5a73] uppercase">
          Itens do checklist
        </p>
        <ul className="space-y-1.5">
          {dto.items.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-2 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-3 py-2 text-sm text-[#7a9bbc]"
            >
              <span className="mt-0.5 flex-shrink-0 font-mono text-[#3d5a73]">
                {item.order}.
              </span>
              {item.content}
            </li>
          ))}
        </ul>
      </div>

      {/* Start button */}
      <StartRunButton templateId={dto.id} />

      {/* Previous runs */}
      {previousRuns.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-wider text-[#3d5a73] uppercase">
            Execuções anteriores
          </p>
          <ul className="space-y-2">
            {previousRuns.map((run) => {
              const percent =
                run.itemCount > 0
                  ? Math.round((run.passedCount / run.itemCount) * 100)
                  : 0
              return (
                <li key={run.id}>
                  <Link
                    href={`/runs/${run.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-4 py-3 transition-colors hover:border-[#00d4ff]/30"
                  >
                    <div className="flex items-center gap-2 text-sm">
                      {run.completedAt ? (
                        <CheckCircle size={14} className="text-green-500" />
                      ) : (
                        <Clock size={14} className="text-[#3d5a73]" />
                      )}
                      <span className="text-[#e8f4fd]">
                        {new Date(run.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                      <span className="text-[#3d5a73]">—</span>
                      <span className="text-[#7a9bbc]">
                        {run.passedCount}/{run.itemCount} passou
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold ${percent === 100 ? "text-green-500" : "text-[#7a9bbc]"}`}
                    >
                      {percent}%
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
