"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { GitFork } from "lucide-react"
import type { TemplateDetailDto } from "@/lib/checklists"

interface ForkTemplateButtonProps {
  readonly template: TemplateDetailDto
}

export function ForkTemplateButton({ template }: ForkTemplateButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleFork() {
    setLoading(true)
    try {
      const res = await fetch("/api/user-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${template.title} (cópia)`,
          description: template.description,
          category: template.category,
          sourceId: template.id,
          items: template.items.map((i) => ({
            content: i.content,
            steps: i.steps ?? [],
          })),
        }),
      })

      if (res.ok) {
        const created = await res.json()
        router.push(`/my-checklists/${created.id}/edit`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      data-testid="fork-button"
      onClick={handleFork}
      disabled={loading}
      className="flex items-center gap-1.5 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-3 py-1.5 text-xs text-[#7a9bbc] transition-colors hover:border-[#00d4ff]/40 hover:text-[#00d4ff] disabled:opacity-50"
    >
      <GitFork size={13} />
      {loading ? "Copiando…" : "Fork"}
    </button>
  )
}
