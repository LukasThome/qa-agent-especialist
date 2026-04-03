import { useState } from "react"
import { Copy, Check } from "lucide-react"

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
