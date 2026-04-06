"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Play } from "lucide-react"

interface StartRunButtonProps {
  readonly templateId?: string
  readonly userTemplateId?: string
}

export function StartRunButton({
  templateId,
  userTemplateId,
}: StartRunButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleStart() {
    setLoading(true)
    try {
      const res = await fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          userTemplateId ? { userTemplateId } : { templateId }
        ),
      })
      const run = await res.json()
      if (run?.id) {
        router.push(`/runs/${run.id}`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      data-testid="start-run-button"
      onClick={handleStart}
      disabled={loading}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00d4ff]/10 py-3 text-sm font-semibold text-[#00d4ff] transition-colors hover:bg-[#00d4ff]/20 disabled:opacity-50"
    >
      <Play size={16} />
      {loading ? "Iniciando…" : "Iniciar checklist"}
    </button>
  )
}
