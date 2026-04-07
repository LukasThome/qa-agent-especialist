"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { X, GitFork, Search } from "lucide-react"
import { CATEGORY_COLORS, formatCategory } from "@/lib/checklists"
import type { TemplateDto } from "@/lib/checklists"

interface ForkTemplateModalProps {
  onClose: () => void
}

export function ForkTemplateModal({ onClose }: ForkTemplateModalProps) {
  const router = useRouter()
  const [templates, setTemplates] = useState<TemplateDto[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [forking, setForking] = useState<string | null>(null)
  const [forkError, setForkError] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/checklists")
      .then((r) => r.json())
      .then((data: unknown) => {
        setTemplates(Array.isArray(data) ? (data as TemplateDto[]) : [])
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = templates.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase())
  )

  async function handleFork(template: TemplateDto) {
    setForking(template.id)
    setForkError(null)
    try {
      const detailRes = await fetch(`/api/checklists/${template.id}`)
      const detail = await detailRes.json()

      const res = await fetch("/api/user-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${template.title} (cópia)`,
          description: detail.description,
          category: template.category,
          sourceId: template.id,
          items: (detail.items ?? []).map(
            (i: { content: string; steps?: string[] }) => ({
              content: i.content,
              steps: i.steps ?? [],
            })
          ),
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setForkError((data as { error?: string }).error ?? "Erro ao copiar.")
        return
      }

      const created = await res.json()
      router.push(`/my-checklists/${created.id}/edit`)
    } catch {
      setForkError("Erro de conexão. Tente novamente.")
    } finally {
      setForking(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl border border-[#1a2d45] bg-[#0a1628] p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#e8f4fd]">
            Criar a partir de template
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#3d5a73] transition-colors hover:text-[#7a9bbc]"
          >
            <X size={16} />
          </button>
        </div>

        {forkError && (
          <p className="rounded border border-red-900/40 bg-red-950/20 px-3 py-2 text-xs text-red-400">
            {forkError}
          </p>
        )}

        {/* Search */}
        <div className="relative">
          <Search
            size={14}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-[#3d5a73]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar template..."
            autoFocus
            className="w-full rounded border border-[#1a2d45] bg-[#070e1a] py-2 pr-3 pl-8 text-sm text-[#e8f4fd] placeholder-[#3d5a73] outline-none focus:border-[#00d4ff]/40"
          />
        </div>

        {/* List */}
        <ul className="max-h-72 space-y-2 overflow-y-auto">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <li
                key={i}
                className="h-14 animate-pulse rounded-lg border border-[#1a2d45] bg-[#0c1524]"
              />
            ))
          ) : filtered.length === 0 ? (
            <li className="py-8 text-center text-sm text-[#3d5a73]">
              Nenhum template encontrado.
            </li>
          ) : (
            filtered.map((t) => {
              const colors = CATEGORY_COLORS[t.category] ?? {
                badge: "bg-[#1a2d45] text-[#7a9bbc] border border-[#1a2d45]",
              }
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => handleFork(t)}
                    disabled={!!forking}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-4 py-3 text-left transition-colors hover:border-[#00d4ff]/30 disabled:opacity-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-[#e8f4fd]">
                        {t.title}
                      </p>
                      <span
                        className={`mt-1 inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold ${colors.badge}`}
                      >
                        {formatCategory(t.category)}
                      </span>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-1.5 text-xs text-[#3d5a73]">
                      {forking === t.id ? (
                        <span className="text-[#00d4ff]">Copiando…</span>
                      ) : (
                        <>
                          <GitFork size={13} />
                          Fork
                        </>
                      )}
                    </div>
                  </button>
                </li>
              )
            })
          )}
        </ul>
      </div>
    </div>
  )
}
