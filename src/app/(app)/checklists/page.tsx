"use client"

import { useState, useEffect } from "react"
import { ChecklistCard } from "@/components/checklist-card"
import { CategoryFilter } from "@/components/category-filter"
import { ClipboardList } from "lucide-react"
import type { TemplateDto } from "@/lib/checklists"

export default function ChecklistsPage() {
  const [templates, setTemplates] = useState<TemplateDto[]>([])
  const [filtered, setFiltered] = useState<TemplateDto[]>([])
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/checklists")
      .then((r) => r.json())
      .then((data: unknown) => {
        const list = Array.isArray(data) ? (data as TemplateDto[]) : []
        setTemplates(list)
        setFiltered(list)
      })
      .finally(() => setLoading(false))
  }, [])

  function handleCategoryChange(category: string | null) {
    setActiveCategory(category)
    if (!category) {
      setFiltered(templates)
    } else {
      setFiltered(templates.filter((t) => t.category === category))
    }
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#e8f4fd]">Checklists</h1>
        <p className="mt-1 text-sm text-[#7a9bbc]">
          Templates de qualidade para acelerar seus processos de QA.
        </p>
      </div>

      {/* Filter */}
      <CategoryFilter active={activeCategory} onChange={handleCategoryChange} />

      {/* Grid */}
      {loading ? (
        <div
          data-testid="loading-skeleton"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="glass-card h-44 animate-pulse rounded-xl border border-[#1a2d45] bg-[#0c1524]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-testid="empty-state"
          className="flex flex-col items-center justify-center gap-3 py-20 text-center"
        >
          <ClipboardList size={48} className="text-[#1a2d45]" />
          <p className="text-sm text-[#7a9bbc]">
            Nenhum checklist disponível no momento.
          </p>
        </div>
      ) : (
        <div
          data-testid="checklists-grid"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((template) => (
            <ChecklistCard key={template.id} template={template} />
          ))}
        </div>
      )}
    </div>
  )
}
