"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { useChecklistStore } from "@/stores/checklist-store"
import { ProgressBar } from "./progress-bar"
import type { TemplateDetailDto } from "@/lib/checklists"

interface ChecklistViewerProps {
  template: TemplateDetailDto
}

export function ChecklistViewer({ template }: ChecklistViewerProps) {
  const { toggleItem, isChecked, getProgress } = useChecklistStore()
  const progress = getProgress(template.id, template.items.length)
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())

  function toggleExpand(itemId: string) {
    setExpandedItems((prev) => {
      const next = new Set(prev)
      if (next.has(itemId)) {
        next.delete(itemId)
      } else {
        next.add(itemId)
      }
      return next
    })
  }

  return (
    <div data-testid="checklist-viewer" className="space-y-6">
      <ProgressBar value={progress} label="Progresso" />

      <ul className="space-y-2">
        {template.items.map((item) => {
          const checked = isChecked(template.id, item.id)
          const hasSteps = item.steps && item.steps.length > 0
          const expanded = expandedItems.has(item.id)

          return (
            <li
              key={item.id}
              data-testid="checklist-item"
              className="rounded-lg border border-[#1a2d45] bg-[#0c1524] transition-colors hover:border-[#1a2d45]/80"
            >
              <div className="flex items-start gap-3 px-4 py-3">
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
                  className={`flex-1 cursor-pointer text-sm leading-relaxed transition-colors ${
                    checked ? "text-[#3d5a73] line-through" : "text-[#e8f4fd]"
                  }`}
                >
                  {item.content}
                </label>
                {hasSteps && (
                  <button
                    type="button"
                    data-testid="expand-steps-button"
                    onClick={() => toggleExpand(item.id)}
                    aria-expanded={expanded}
                    aria-label={expanded ? "Ocultar passos" : "Ver passos"}
                    className="flex-shrink-0 text-[#3d5a73] transition-colors hover:text-[#7a9bbc]"
                  >
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                )}
              </div>

              {hasSteps && expanded && (
                <ol
                  data-testid="item-steps"
                  className="mx-4 mb-3 space-y-1.5 border-t border-[#1a2d45] pt-3"
                >
                  {item.steps!.map((step, i) => (
                    <li key={i} className="flex gap-2.5 text-xs text-[#7a9bbc]">
                      <span className="flex-shrink-0 font-mono text-[#3d5a73]">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
