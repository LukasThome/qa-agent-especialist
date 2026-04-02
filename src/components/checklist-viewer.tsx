"use client"

import { useChecklistStore } from "@/stores/checklist-store"
import { ProgressBar } from "./progress-bar"
import type { TemplateDetailDto } from "@/lib/checklists"

interface ChecklistViewerProps {
  template: TemplateDetailDto
}

export function ChecklistViewer({ template }: ChecklistViewerProps) {
  const { toggleItem, isChecked, getProgress } = useChecklistStore()
  const progress = getProgress(template.id, template.items.length)

  return (
    <div data-testid="checklist-viewer" className="space-y-6">
      <ProgressBar value={progress} label="Progresso" />

      <ul className="space-y-2">
        {template.items.map((item) => {
          const checked = isChecked(template.id, item.id)
          return (
            <li
              key={item.id}
              data-testid="checklist-item"
              className="flex items-start gap-3 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-4 py-3 transition-colors hover:border-[#1a2d45]/80"
            >
              <input
                type="checkbox"
                id={`item-${item.id}`}
                checked={checked}
                onChange={() => toggleItem(template.id, item.id)}
                className="mt-0.5 h-4 w-4 flex-shrink-0 cursor-pointer accent-[#00d4ff]"
                aria-label={item.content}
              />
              <label
                htmlFor={`item-${item.id}`}
                className={`cursor-pointer text-sm leading-relaxed transition-colors ${
                  checked ? "text-[#3d5a73] line-through" : "text-[#e8f4fd]"
                }`}
              >
                {item.content}
              </label>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
