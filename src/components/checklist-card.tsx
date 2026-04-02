import Link from "next/link"
import { CheckSquare } from "lucide-react"
import {
  CATEGORY_COLORS,
  formatCategory,
  type TemplateDto,
} from "@/lib/checklists"

interface ChecklistCardProps {
  template: TemplateDto
}

export function ChecklistCard({ template }: ChecklistCardProps) {
  const colors = CATEGORY_COLORS[template.category] ?? {
    badge: "bg-[#1a2d45] text-[#7a9bbc] border border-[#1a2d45]",
    border: "border-[#1a2d45]",
  }

  return (
    <Link
      href={`/checklists/${template.id}`}
      data-testid="checklist-card"
      className={`glass-card group flex flex-col gap-4 rounded-xl border p-5 transition-all hover:border-[#00d4ff]/30 hover:shadow-[0_0_20px_rgba(0,212,255,0.08)] ${colors.border}`}
    >
      {/* Category badge */}
      <span
        data-testid="category-badge"
        className={`inline-flex w-fit items-center rounded-md px-2 py-0.5 text-xs font-semibold ${colors.badge}`}
      >
        {formatCategory(template.category)}
      </span>

      {/* Title */}
      <h3
        data-testid="template-title"
        className="text-sm leading-snug font-semibold text-[#e8f4fd] transition-colors group-hover:text-[#00d4ff]"
      >
        {template.title}
      </h3>

      {/* Description */}
      {template.description && (
        <p className="line-clamp-2 text-xs leading-relaxed text-[#7a9bbc]">
          {template.description}
        </p>
      )}

      {/* Footer */}
      <div className="mt-auto flex items-center gap-2 text-xs text-[#3d5a73]">
        <CheckSquare size={14} />
        <span data-testid="item-count">{template.itemCount} itens</span>
      </div>
    </Link>
  )
}
