"use client"

import { useState, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, Copy, Check, X, Download, Save } from "lucide-react"
import { ProgressBar } from "./progress-bar"
import { calcProgress } from "@/lib/checklists"
import type { RunDetailDto, ItemResultDto } from "@/lib/checklists"

interface RunViewerProps {
  readonly run: RunDetailDto
}

function CopyButton({ text }: { readonly text: string }) {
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

function renderStepText(text: string): React.ReactNode {
  const parts = text.split(/({{[^}]+}}|`[^`]+`)/g)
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

function exportMarkdown(
  run: RunDetailDto,
  results: Map<string, ItemResultDto>
) {
  const date = new Date().toLocaleDateString("pt-BR")
  const passed = run.items.filter((i) => results.get(i.id)?.state === "passed")
  const failed = run.items.filter((i) => results.get(i.id)?.state === "failed")
  const pending = run.items.filter((i) => !results.has(i.id))
  const percent = calcProgress(passed.length, run.itemCount)

  const lines: string[] = [
    `# ${run.title} — Resultado`,
    "",
    `**Data:** ${date}  `,
    `**Categoria:** ${run.category}  `,
    "",
    "## Resumo",
    "",
    "| Status | Itens |",
    "|--------|-------|",
    `| ✅ Passou | ${passed.length} |`,
    `| ❌ Falhou | ${failed.length} |`,
    `| ⏳ Pendente | ${pending.length} |`,
    "",
    `**Progresso:** ${passed.length}/${run.itemCount} (${percent}%)`,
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
      const note = results.get(i.id)?.note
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
  a.download = `checklist-${run.templateId}-${new Date().toISOString().split("T")[0]}.md`
  a.click()
  URL.revokeObjectURL(url)
}

function itemTextColor(state: "passed" | "failed" | null): string {
  if (state === "passed") return "text-green-500/70 line-through"
  if (state === "failed") return "text-red-400/80"
  return "text-[#e8f4fd]"
}

export function RunViewer({ run }: RunViewerProps) {
  const router = useRouter()
  const [results, setResults] = useState<Map<string, ItemResultDto>>(
    () => new Map(run.itemResults.map((r) => [r.itemId, r]))
  )
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [completed, setCompleted] = useState(!!run.completedAt)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const passedCount = Array.from(results.values()).filter(
    (r) => r.state === "passed"
  ).length
  const failedCount = Array.from(results.values()).filter(
    (r) => r.state === "failed"
  ).length
  const pendingCount = run.itemCount - passedCount - failedCount
  const percent = calcProgress(passedCount, run.itemCount)

  const scheduleSave = useCallback(
    (nextResults: Map<string, ItemResultDto>) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      saveTimerRef.current = setTimeout(async () => {
        setSaving(true)
        try {
          await fetch(`/api/runs/${run.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              itemResults: Array.from(nextResults.values()),
            }),
          })
        } finally {
          setSaving(false)
        }
      }, 600)
    },
    [run.id]
  )

  function handleStateButton(itemId: string, state: "passed" | "failed") {
    if (completed) return
    setResults((prev) => {
      const next = new Map(prev)
      const current = next.get(itemId)
      if (current?.state === state) {
        next.delete(itemId)
      } else {
        next.set(itemId, { itemId, state, note: current?.note })
      }
      scheduleSave(next)
      return next
    })
  }

  function handleNote(itemId: string, note: string) {
    if (completed) return
    setResults((prev) => {
      const next = new Map(prev)
      const current = next.get(itemId)
      if (current) {
        next.set(itemId, { ...current, note: note || undefined })
      }
      scheduleSave(next)
      return next
    })
  }

  function toggleExpand(itemId: string) {
    setExpandedItems((prev) => {
      const next = new Set(prev)
      if (next.has(itemId)) next.delete(itemId)
      else next.add(itemId)
      return next
    })
  }

  async function handleComplete() {
    setCompleting(true)
    try {
      await fetch(`/api/runs/${run.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemResults: Array.from(results.values()),
          complete: true,
        }),
      })
      setCompleted(true)
      router.refresh()
    } finally {
      setCompleting(false)
    }
  }

  return (
    <div data-testid="run-viewer" className="space-y-4">
      {/* Progress + actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <ProgressBar value={percent} label="Passou" />
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          {saving && (
            <span className="text-xs text-[#3d5a73]">
              <Save size={12} className="mr-1 inline animate-pulse" />
              Salvando…
            </span>
          )}
          <button
            type="button"
            data-testid="export-button"
            onClick={() => exportMarkdown(run, results)}
            className="flex items-center gap-1.5 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-3 py-1.5 text-xs text-[#7a9bbc] transition-colors hover:border-[#00d4ff]/40 hover:text-[#00d4ff]"
            aria-label="Exportar resultado"
          >
            <Download size={13} />
            Exportar
          </button>
          {!completed && (
            <button
              type="button"
              onClick={handleComplete}
              disabled={completing}
              className="flex items-center gap-1.5 rounded-lg bg-green-600/20 px-3 py-1.5 text-xs font-medium text-green-400 transition-colors hover:bg-green-600/30 disabled:opacity-50"
            >
              {completing ? "Finalizando…" : "Finalizar"}
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div
        data-testid="stats-summary"
        className="flex gap-4 text-xs text-[#3d5a73]"
      >
        <span className="text-green-500">{passedCount} passou</span>
        <span className="text-red-500">{failedCount} falhou</span>
        <span>{pendingCount} pendente</span>
      </div>

      {/* Items */}
      <ul className="space-y-2">
        {run.items.map((item) => {
          const result = results.get(item.id)
          const state = result?.state ?? null
          const note = result?.note ?? ""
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
                  className={`flex-1 text-sm leading-relaxed transition-colors ${itemTextColor(state)}`}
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
                    disabled={completed}
                    className={`rounded p-1 transition-colors disabled:opacity-40 ${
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
                    disabled={completed}
                    className={`rounded p-1 transition-colors disabled:opacity-40 ${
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

              {state === "failed" && !completed && (
                <div className="mx-4 mb-3">
                  <textarea
                    data-testid="item-note-input"
                    value={note}
                    onChange={(e) => handleNote(item.id, e.target.value)}
                    placeholder="Descreva o que falhou (opcional)..."
                    rows={2}
                    className="w-full resize-none rounded border border-red-900/40 bg-red-950/20 px-3 py-2 text-xs text-[#e8f4fd] placeholder-[#3d5a73] outline-none focus:border-red-500/40"
                  />
                </div>
              )}

              {state === "failed" && completed && note && (
                <p className="mx-4 mb-3 text-xs text-[#7a9bbc] italic">
                  {note}
                </p>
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
                      <li key={step} className="flex gap-2.5 text-xs">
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
