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
  const [error, setError] = useState<string | null>(null)

  async function handleFork() {
    setLoading(true)
    setError(null)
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

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(
          (data as { error?: string }).error ?? "Erro ao copiar template."
        )
        return
      }

      const created = await res.json()
      router.push(`/my-checklists/${created.id}/edit`)
    } catch {
      setError("Erro de conexão. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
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
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </div>
  )
}
