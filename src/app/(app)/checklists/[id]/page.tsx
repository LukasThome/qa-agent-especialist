import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  formatCategory,
  CATEGORY_COLORS,
  type TemplateDetailDto,
} from "@/lib/checklists"
import { ChecklistViewer } from "@/components/checklist-viewer"

interface Props {
  params: Promise<{ id: string }>
}

export default async function ChecklistDetailPage({ params }: Props) {
  const { id } = await params
  const session = await auth()

  let dto: TemplateDetailDto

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
      {/* Back link */}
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

        <p className="text-xs text-[#3d5a73]">
          {dto.itemCount} itens · Usuário: {session?.user?.name?.split(" ")[0]}
        </p>
      </div>

      {/* Viewer with local checklist interaction */}
      <ChecklistViewer template={dto} />
    </div>
  )
}
