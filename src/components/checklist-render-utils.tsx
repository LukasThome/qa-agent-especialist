import { useState } from "react"
import { Copy, Check } from "lucide-react"
import { calcProgress } from "@/lib/checklists"

// Limit match length to prevent unbounded backtracking
const PARAM_RE = /({{[^}]{0,500}}})/g
const STEP_RE = /({{[^}]{0,500}}}|`[^`]{0,500}`)/g

export function CopyButton({ text }: { readonly text: string }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copiar"
      className="flex-shrink-0 text-[#3d5a73] transition-colors hover:text-[#7a9bbc]"
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
    </button>
  )
}

export function renderCodeText(text: string): React.ReactNode {
  const parts = text.split(PARAM_RE)
  return parts.map((part) =>
    part.startsWith("{{") && part.endsWith("}}") ? (
      <span key={part} className="text-amber-400">
        {part}
      </span>
    ) : (
      <span key={part}>{part}</span>
    )
  )
}

export interface ChecklistExportData {
  title: string
  category: string
  filename: string
  totalItems: number
  items: { id: string; content: string }[]
  getState: (itemId: string) => "passed" | "failed" | null
  getNote: (itemId: string) => string | undefined
}

export function exportMarkdown(data: ChecklistExportData): void {
  const date = new Date().toLocaleDateString("pt-BR")
  const passed = data.items.filter((i) => data.getState(i.id) === "passed")
  const failed = data.items.filter((i) => data.getState(i.id) === "failed")
  const pending = data.items.filter((i) => data.getState(i.id) === null)
  const percent = calcProgress(passed.length, data.totalItems)

  const lines: string[] = [
    `# ${data.title} — Resultado`,
    "",
    `**Data:** ${date}  `,
    `**Categoria:** ${data.category}  `,
    "",
    "## Resumo",
    "",
    "| Status | Itens |",
    "|--------|-------|",
    `| ✅ Passou | ${passed.length} |`,
    `| ❌ Falhou | ${failed.length} |`,
    `| ⏳ Pendente | ${pending.length} |`,
    "",
    `**Progresso:** ${passed.length}/${data.totalItems} (${percent}%)`,
    "",
    "---",
    "",
  ]

  if (passed.length > 0) {
    lines.push(`## ✅ Passou (${passed.length})`, "")
    passed.forEach((i) => lines.push(`- ${i.content}`))
    lines.push("")
  }

  if (failed.length > 0) {
    lines.push(`## ❌ Falhou (${failed.length})`, "")
    failed.forEach((i) => {
      lines.push(`- **${i.content}**`)
      const note = data.getNote(i.id)
      if (note) lines.push(`  > ${note}`)
    })
    lines.push("")
  }

  if (pending.length > 0) {
    lines.push(`## ⏳ Pendente (${pending.length})`, "")
    pending.forEach((i) => lines.push(`- ${i.content}`))
    lines.push("")
  }

  const blob = new Blob([lines.join("\n")], { type: "text/markdown" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${data.filename}.md`
  a.click()
  URL.revokeObjectURL(url)
}

export function renderStepText(text: string): React.ReactNode {
  const parts = text.split(STEP_RE)
  return parts.map((part) => {
    if (part.startsWith("{{") && part.endsWith("}}")) {
      return (
        <span key={part} className="font-mono text-amber-400">
          {part}
        </span>
      )
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={part}
          className="rounded bg-[#1a2d45] px-1 font-mono text-[10px] text-[#00d4ff]"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <span key={part}>{part}</span>
  })
}
