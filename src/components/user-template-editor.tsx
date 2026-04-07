"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2, ChevronDown, GripVertical } from "lucide-react"
import type {
  UserTemplateDetailDto,
  UserTemplateItemInput,
  TemplateItemDto,
} from "@/lib/checklists"

interface ItemDraft {
  content: string
  steps: string[]
  expanded: boolean
}

interface PrefillData {
  title: string
  description?: string | null
  category: string
  items: TemplateItemDto[]
}

interface UserTemplateEditorProps {
  /** When provided with an id, editor is in edit mode */
  initial?: UserTemplateDetailDto
  /** When provided (no id), editor is in create mode pre-filled with fork data */
  prefill?: PrefillData
}

function emptyItem(): ItemDraft {
  return { content: "", steps: [], expanded: false }
}

function itemsFromSource(source: TemplateItemDto[] | undefined): ItemDraft[] {
  if (!source?.length) return [emptyItem()]
  return source.map((i) => ({
    content: i.content,
    steps: i.steps ?? [],
    expanded: false,
  }))
}

export function UserTemplateEditor({
  initial,
  prefill,
}: UserTemplateEditorProps) {
  const router = useRouter()
  const isEdit = !!initial

  const seed = initial ?? prefill
  const [title, setTitle] = useState(seed?.title ?? "")
  const [description, setDescription] = useState(seed?.description ?? "")
  const [category, setCategory] = useState(seed?.category ?? "")
  const [items, setItems] = useState<ItemDraft[]>(itemsFromSource(seed?.items))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function addItem() {
    setItems((prev) => [...prev, emptyItem()])
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  function updateItemContent(index: number, content: string) {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, content } : item))
    )
  }

  function toggleItemExpand(index: number) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, expanded: !item.expanded } : item
      )
    )
  }

  function addStep(itemIndex: number) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === itemIndex ? { ...item, steps: [...item.steps, ""] } : item
      )
    )
  }

  function updateStep(itemIndex: number, stepIndex: number, value: string) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === itemIndex
          ? {
              ...item,
              steps: item.steps.map((s, si) => (si === stepIndex ? value : s)),
            }
          : item
      )
    )
  }

  function removeStep(itemIndex: number, stepIndex: number) {
    setItems((prev) =>
      prev.map((item, i) =>
        i === itemIndex
          ? { ...item, steps: item.steps.filter((_, si) => si !== stepIndex) }
          : item
      )
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!title.trim() || !category.trim()) {
      setError("Título e categoria são obrigatórios.")
      return
    }

    const nonEmptyItems = items.filter((i) => i.content.trim())
    if (nonEmptyItems.length === 0) {
      setError("Adicione pelo menos um item.")
      return
    }

    const payload: UserTemplateItemInput[] = nonEmptyItems.map((i) => ({
      content: i.content,
      steps: i.steps,
    }))

    setSaving(true)
    try {
      const res = await fetch(
        isEdit ? `/api/user-templates/${initial!.id}` : "/api/user-templates",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            description: description || undefined,
            category,
            items: payload,
          }),
        }
      )

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError((data as { error?: string }).error ?? "Erro ao salvar.")
        return
      }

      router.push("/my-checklists")
      router.refresh()
    } catch {
      setError("Erro de conexão. Tente novamente.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Metadata */}
      <div className="space-y-4 rounded-xl border border-[#1a2d45] bg-[#0c1524] p-5">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#7a9bbc]">
            Título <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Checklist de Deploy"
            className="w-full rounded border border-[#1a2d45] bg-[#070e1a] px-3 py-2 text-sm text-[#e8f4fd] placeholder-[#3d5a73] outline-none focus:border-[#00d4ff]/40"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#7a9bbc]">
            Categoria <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Ex: Deploy, Mobile, API..."
            className="w-full rounded border border-[#1a2d45] bg-[#070e1a] px-3 py-2 text-sm text-[#e8f4fd] placeholder-[#3d5a73] outline-none focus:border-[#00d4ff]/40"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#7a9bbc]">
            Descrição
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descreva o propósito deste checklist..."
            rows={2}
            className="w-full resize-none rounded border border-[#1a2d45] bg-[#070e1a] px-3 py-2 text-sm text-[#e8f4fd] placeholder-[#3d5a73] outline-none focus:border-[#00d4ff]/40"
          />
        </div>
      </div>

      {/* Items */}
      <div className="space-y-3">
        <p className="text-xs font-medium tracking-wider text-[#3d5a73] uppercase">
          Itens ({items.filter((i) => i.content.trim()).length})
        </p>

        <ul className="space-y-2">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="rounded-xl border border-[#1a2d45] bg-[#0c1524]"
            >
              {/* Item header */}
              <div className="flex items-center gap-2 px-3 py-2.5">
                <GripVertical
                  size={14}
                  className="flex-shrink-0 text-[#1a2d45]"
                />
                <span className="flex-shrink-0 font-mono text-xs text-[#3d5a73]">
                  {idx + 1}.
                </span>
                <input
                  type="text"
                  value={item.content}
                  onChange={(e) => updateItemContent(idx, e.target.value)}
                  placeholder="Descreva o item a verificar..."
                  className="flex-1 bg-transparent text-sm text-[#e8f4fd] placeholder-[#3d5a73] outline-none"
                />
                <button
                  type="button"
                  onClick={() => toggleItemExpand(idx)}
                  aria-label={
                    item.expanded ? "Ocultar steps" : "Adicionar steps"
                  }
                  className="flex-shrink-0 rounded p-1 text-[#3d5a73] transition-colors hover:text-[#7a9bbc]"
                >
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${item.expanded ? "rotate-180" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  aria-label="Remover item"
                  className="flex-shrink-0 rounded p-1 text-[#3d5a73] transition-colors hover:text-red-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Steps */}
              {item.expanded && (
                <div className="space-y-2 border-t border-[#1a2d45] px-4 pt-3 pb-3">
                  <p className="text-[10px] font-medium tracking-wider text-[#3d5a73] uppercase">
                    Passos
                  </p>
                  {item.steps.map((step, si) => (
                    <div key={si} className="flex items-start gap-2">
                      <span className="mt-2 flex-shrink-0 font-mono text-[10px] text-[#3d5a73]">
                        {si + 1}.
                      </span>
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => updateStep(idx, si, e.target.value)}
                        placeholder="Passo de instrução ou `comando`"
                        className="flex-1 rounded border border-[#1a2d45] bg-[#070e1a] px-2.5 py-1.5 text-xs text-[#e8f4fd] placeholder-[#3d5a73] outline-none focus:border-[#00d4ff]/40"
                      />
                      <button
                        type="button"
                        onClick={() => removeStep(idx, si)}
                        aria-label="Remover passo"
                        className="mt-1.5 flex-shrink-0 text-[#3d5a73] transition-colors hover:text-red-400"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addStep(idx)}
                    className="flex items-center gap-1.5 text-xs text-[#3d5a73] transition-colors hover:text-[#7a9bbc]"
                  >
                    <Plus size={12} />
                    Adicionar passo
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={addItem}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#1a2d45] py-3 text-xs text-[#3d5a73] transition-colors hover:border-[#00d4ff]/30 hover:text-[#7a9bbc]"
        >
          <Plus size={14} />
          Adicionar item
        </button>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-[#1a2d45] px-4 py-2 text-sm text-[#7a9bbc] transition-colors hover:text-[#e8f4fd]"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#00d4ff]/10 px-4 py-2 text-sm font-medium text-[#00d4ff] transition-colors hover:bg-[#00d4ff]/20 disabled:opacity-50"
        >
          {saving
            ? "Salvando…"
            : isEdit
              ? "Salvar alterações"
              : "Criar checklist"}
        </button>
      </div>
    </form>
  )
}
