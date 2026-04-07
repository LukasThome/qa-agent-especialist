"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, ClipboardList, GitFork } from "lucide-react"
import { UserTemplateCard } from "@/components/user-template-card"
import { StartRunButton } from "@/components/start-run-button"
import { ForkTemplateModal } from "@/components/fork-template-modal"
import type { UserTemplateDto } from "@/lib/checklists"

export default function MyChecklistsPage() {
  const [templates, setTemplates] = useState<UserTemplateDto[]>([])
  const [loading, setLoading] = useState(true)
  const [showForkModal, setShowForkModal] = useState(false)

  useEffect(() => {
    fetch("/api/user-templates")
      .then((r) => r.json())
      .then((data: unknown) => {
        setTemplates(Array.isArray(data) ? (data as UserTemplateDto[]) : [])
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleDelete(id: string) {
    if (!confirm("Deletar este checklist?")) return
    await fetch(`/api/user-templates/${id}`, { method: "DELETE" })
    setTemplates((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div className="space-y-6 p-6">
      {showForkModal && (
        <ForkTemplateModal onClose={() => setShowForkModal(false)} />
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#e8f4fd]">Meus Checklists</h1>
          <p className="mt-1 text-sm text-[#7a9bbc]">
            Checklists personalizados criados por você.
          </p>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowForkModal(true)}
            className="flex items-center gap-2 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-3 py-2 text-sm text-[#7a9bbc] transition-colors hover:border-[#00d4ff]/30 hover:text-[#00d4ff]"
          >
            <GitFork size={15} />A partir de template
          </button>
          <Link
            href="/my-checklists/new"
            className="flex items-center gap-2 rounded-lg bg-[#00d4ff]/10 px-4 py-2 text-sm font-medium text-[#00d4ff] transition-colors hover:bg-[#00d4ff]/20"
          >
            <Plus size={16} />
            Criar
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-xl border border-[#1a2d45] bg-[#0c1524]"
            />
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
          <ClipboardList size={48} className="text-[#1a2d45]" />
          <p className="text-sm text-[#7a9bbc]">
            Você ainda não criou nenhum checklist.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowForkModal(true)}
              className="flex items-center gap-2 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-4 py-2 text-sm text-[#7a9bbc] transition-colors hover:border-[#00d4ff]/30 hover:text-[#00d4ff]"
            >
              <GitFork size={15} />A partir de template
            </button>
            <Link
              href="/my-checklists/new"
              className="flex items-center gap-2 rounded-lg bg-[#00d4ff]/10 px-4 py-2 text-sm font-medium text-[#00d4ff] transition-colors hover:bg-[#00d4ff]/20"
            >
              <Plus size={16} />
              Do zero
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <div key={template.id} className="flex flex-col gap-2">
              <UserTemplateCard template={template} onDelete={handleDelete} />
              <StartRunButton userTemplateId={template.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
