"use client"

import { CATEGORY_LABELS } from "@/lib/checklists"

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS)

interface CategoryFilterProps {
  active: string | null
  onChange: (category: string | null) => void
}

export function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div
      data-testid="category-filter"
      role="group"
      aria-label="Filtrar por categoria"
      className="flex flex-wrap gap-2"
    >
      <button
        data-testid="filter-all"
        onClick={() => onChange(null)}
        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
          active === null
            ? "bg-[#00d4ff]/20 text-[#00d4ff] ring-1 ring-[#00d4ff]/40"
            : "bg-[#111e30] text-[#7a9bbc] hover:bg-[#1a2d45] hover:text-[#e8f4fd]"
        }`}
      >
        Todos
      </button>

      {ALL_CATEGORIES.map((cat) => (
        <button
          key={cat}
          data-testid={`filter-${cat.toLowerCase()}`}
          onClick={() => onChange(cat)}
          className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
            active === cat
              ? "bg-[#00d4ff]/20 text-[#00d4ff] ring-1 ring-[#00d4ff]/40"
              : "bg-[#111e30] text-[#7a9bbc] hover:bg-[#1a2d45] hover:text-[#e8f4fd]"
          }`}
        >
          {CATEGORY_LABELS[cat]}
        </button>
      ))}
    </div>
  )
}
