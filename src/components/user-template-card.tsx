"use client"

import Link from "next/link"
import { CheckSquare, Pencil, Trash2 } from "lucide-react"
import type { UserTemplateDto } from "@/lib/checklists"

interface UserTemplateCardProps {
  template: UserTemplateDto
  onDelete: (id: string) => void
}

export function UserTemplateCard({
  template,
  onDelete,
}: UserTemplateCardProps) {
  return (
    <div
      data-testid="user-template-card"
      className="glass-card flex flex-col gap-4 rounded-xl border border-[#1a2d45] p-5 transition-all hover:border-[#00d4ff]/30 hover:shadow-[0_0_20px_rgba(0,212,255,0.08)]"
    >
      {/* Category badge */}
      <span className="inline-flex w-fit items-center rounded-md border border-[#1a2d45] bg-[#1a2d45] px-2 py-0.5 text-xs font-semibold text-[#7a9bbc]">
        {template.category}
      </span>

      {/* Title */}
      <h3 className="text-sm leading-snug font-semibold text-[#e8f4fd]">
        {template.title}
      </h3>

      {/* Description */}
      {template.description && (
        <p className="line-clamp-2 text-xs leading-relaxed text-[#7a9bbc]">
          {template.description}
        </p>
      )}

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-[#3d5a73]">
          <CheckSquare size={14} />
          <span>{template.itemCount} itens</span>
          {template.sourceId && (
            <span className="rounded bg-[#0c1524] px-1.5 py-0.5 text-[10px] text-[#3d5a73]">
              fork
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Link
            href={`/my-checklists/${template.id}/edit`}
            data-testid="edit-button"
            className="rounded p-1.5 text-[#3d5a73] transition-colors hover:text-[#7a9bbc]"
            aria-label="Editar"
          >
            <Pencil size={14} />
          </Link>
          <button
            type="button"
            data-testid="delete-button"
            onClick={() => onDelete(template.id)}
            className="rounded p-1.5 text-[#3d5a73] transition-colors hover:text-red-400"
            aria-label="Deletar"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
