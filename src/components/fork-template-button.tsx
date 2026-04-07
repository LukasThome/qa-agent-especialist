"use client"

import { useRouter } from "next/navigation"
import { GitFork } from "lucide-react"
import type { TemplateDetailDto } from "@/lib/checklists"

interface ForkTemplateButtonProps {
  readonly template: TemplateDetailDto
}

export function ForkTemplateButton({ template }: ForkTemplateButtonProps) {
  const router = useRouter()

  function handleFork() {
    router.push(`/my-checklists/new?from=${template.id}`)
  }

  return (
    <button
      type="button"
      data-testid="fork-button"
      onClick={handleFork}
      className="flex items-center gap-1.5 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-3 py-1.5 text-xs text-[#7a9bbc] transition-colors hover:border-[#00d4ff]/40 hover:text-[#00d4ff]"
    >
      <GitFork size={13} />
      Fork
    </button>
  )
}
