"use client"

import { useState } from "react"
import { ChevronDown, Copy, Check, X, Download } from "lucide-react"
import { useChecklistStore } from "@/stores/checklist-store"
import { ProgressBar } from "./progress-bar"
import type { TemplateDetailDto } from "@/lib/checklists"

interface ChecklistViewerProps {
  template: TemplateDetailDto
}

function CopyButton({ text }: { text: string }) {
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

function renderCodeText(text: string): React.ReactNode {
  const parts = text.split(/({{[^}]+}})/g)
  return parts.map((part, i) =>
    part.startsWith("{{") && part.endsWith("}}") ? (
      <span key={i} className="text-amber-400">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}

function renderStepText(text: string): React.ReactNode {
  const parts = text.split(/({{[^}]+}}|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith("{{") && part.endsWith("}}")) {
      return (
        <span key={i} className="font-mono text-amber-400">
          {part}
        </span>
      )
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-[#1a2d45] px-1 font-mono text-[10px] text-[#00d4ff]"
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <span key={i}>{part}</span>
  })
}

function exportMarkdown(
  template: TemplateDetailDto,
  getItemState: (tid: string, iid: string) => "passed" | "failed" | null,
  getItemNote: (tid: string, iid: string) => string
) {
  const date = new Date().toLocaleDateString("pt-BR")
  const passed = template.items.filter(
    (i) => getItemState(template.id, i.id) === "passed"
  )
  const failed = template.items.filter(
    (i) => getItemState(template.id, i.id) === "failed"
  )
  const pending = template.items.filter(
    (i) => getItemState(template.id, i.id) === null
  )
  const percent = Math.round((passed.length / template.items.length) * 100) || 0

  const lines: string[] = [
    `# ${template.title} — Resultado`,
    "",
    `**Data:** ${date}  `,
    `**Categoria:** ${template.category}  `,
    "",
    "## Resumo",
    "",
    "| Status | Itens |",
    "|--------|-------|",
    `| ✅ Passou | ${passed.length} |`,
    `| ❌ Falhou | ${failed.length} |`,
    `| ⏳ Pendente | ${pending.length} |`,
    "",
    `**Progresso:** ${passed.length}/${template.items.length} (${percent}%)`,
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
      const note = getItemNote(template.id, i.id)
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
  a.download = `checklist-${template.id}-${new Date().toISOString().split("T")[0]}.md`
  a.click()
  URL.revokeObjectURL(url)
}

export function ChecklistViewer({ template }: ChecklistViewerProps) {
  const { setItemState, getItemState, setItemNote, getItemNote, getStats } =
    useChecklistStore()
  const stats = getStats(template.id, template.items.length)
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

  function handleStateButton(itemId: string, state: "passed" | "failed") {
    const current = getItemState(template.id, itemId)
    setItemState(template.id, itemId, current === state ? null : state)
  }

  return (
    <div data-testid="checklist-viewer" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <ProgressBar value={stats.percent} label="Passou" />
        </div>
        <button
          type="button"
          data-testid="export-button"
          onClick={() => exportMarkdown(template, getItemState, getItemNote)}
          className="flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-3 py-1.5 text-xs text-[#7a9bbc] transition-colors hover:border-[#00d4ff]/40 hover:text-[#00d4ff]"
          aria-label="Exportar resultado"
        >
          <Download size={13} />
          Exportar
        </button>
      </div>

      <div
        data-testid="stats-summary"
        className="flex gap-4 text-xs text-[#3d5a73]"
      >
        <span className="text-green-500">{stats.passed} passou</span>
        <span className="text-red-500">{stats.failed} falhou</span>
        <span>{stats.pending} pendente</span>
      </div>

      <ul className="space-y-2">
        {template.items.map((item) => {
          const state = getItemState(template.id, item.id)
          const note = getItemNote(template.id, item.id)
          const hasSteps = item.steps && item.steps.length > 0
          const expanded = expandedItems.has(item.id)

          return (
            <li
              key={item.id}
              data-testid="checklist-item"
              className="rounded-lg border border-[#1a2d45] bg-[#0c1524] transition-colors hover:border-[#1a2d45]/80"
            >
              <div className="flex items-start gap-3 px-4 py-3">
                <span
                  className={`flex-1 text-sm leading-relaxed transition-colors ${
                    state === "passed"
                      ? "text-green-500/70 line-through"
                      : state === "failed"
                        ? "text-red-400/80"
                        : "text-[#e8f4fd]"
                  }`}
                >
                  {item.content}
                </span>

                <div className="flex flex-shrink-0 items-center gap-1">
                  <button
                    type="button"
                    data-testid="pass-button"
                    onClick={() => handleStateButton(item.id, "passed")}
                    aria-label="Marcar como passou"
                    aria-pressed={state === "passed"}
                    className={`rounded p-1 transition-colors ${
                      state === "passed"
                        ? "text-green-500"
                        : "text-[#3d5a73] hover:text-green-500"
                    }`}
                  >
                    <Check size={15} />
                  </button>
                  <button
                    type="button"
                    data-testid="fail-button"
                    onClick={() => handleStateButton(item.id, "failed")}
                    aria-label="Marcar como falhou"
                    aria-pressed={state === "failed"}
                    className={`rounded p-1 transition-colors ${
                      state === "failed"
                        ? "text-red-500"
                        : "text-[#3d5a73] hover:text-red-500"
                    }`}
                  >
                    <X size={15} />
                  </button>
                  {hasSteps && (
                    <button
                      type="button"
                      data-testid="expand-steps-button"
                      onClick={() => toggleExpand(item.id)}
                      aria-expanded={expanded}
                      aria-label={expanded ? "Ocultar passos" : "Ver passos"}
                      className="rounded p-1 text-[#3d5a73] transition-colors hover:text-[#7a9bbc]"
                    >
                      <ChevronDown
                        size={15}
                        className={`transition-transform ${expanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  )}
                </div>
              </div>

              {state === "failed" && (
                <div className="mx-4 mb-3">
                  <textarea
                    data-testid="item-note-input"
                    value={note}
                    onChange={(e) =>
                      setItemNote(template.id, item.id, e.target.value)
                    }
                    placeholder="Descreva o que falhou (opcional)..."
                    rows={2}
                    className="w-full resize-none rounded border border-red-900/40 bg-red-950/20 px-3 py-2 text-xs text-[#e8f4fd] placeholder-[#3d5a73] outline-none focus:border-red-500/40"
                  />
                </div>
              )}

              {hasSteps && expanded && (
                <ol
                  data-testid="item-steps"
                  className="mx-4 mb-3 space-y-2 border-t border-[#1a2d45] pt-3"
                >
                  {item.steps!.map((step, i) => {
                    const isCodeBlock =
                      step.startsWith("`") && step.endsWith("`")
                    const codeContent = isCodeBlock ? step.slice(1, -1) : null

                    return (
                      <li key={i} className="flex gap-2.5 text-xs">
                        <span className="mt-0.5 flex-shrink-0 font-mono text-[#3d5a73]">
                          {i + 1}.
                        </span>
                        {isCodeBlock ? (
                          <div className="flex flex-1 items-center gap-2 rounded border border-[#1a2d45] bg-[#070e1a] px-2.5 py-1.5">
                            <span className="flex-1 font-mono text-[10px] break-all text-[#00d4ff]">
                              {renderCodeText(codeContent!)}
                            </span>
                            <CopyButton text={codeContent!} />
                          </div>
                        ) : (
                          <span className="text-[#7a9bbc]">
                            {renderStepText(step)}
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ol>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
