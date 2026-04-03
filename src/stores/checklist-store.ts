import { create } from "zustand"
import { calcProgress } from "@/lib/checklists"

export type ItemState = "passed" | "failed"

export interface ChecklistStats {
  passed: number
  failed: number
  pending: number
  percent: number
}

interface ChecklistState {
  // templateId → itemId → state
  itemStates: Record<string, Record<string, ItemState>>
  // templateId → itemId → note (only meaningful when state === "failed")
  itemNotes: Record<string, Record<string, string>>

  setItemState: (
    templateId: string,
    itemId: string,
    state: ItemState | null
  ) => void
  getItemState: (templateId: string, itemId: string) => ItemState | null
  setItemNote: (templateId: string, itemId: string, note: string) => void
  getItemNote: (templateId: string, itemId: string) => string
  getStats: (templateId: string, totalItems: number) => ChecklistStats
  getProgress: (templateId: string, totalItems: number) => number
}

export const useChecklistStore = create<ChecklistState>((set, get) => ({
  itemStates: {},
  itemNotes: {},

  setItemState(templateId, itemId, state) {
    set((prev) => {
      const templateStates = { ...(prev.itemStates[templateId] ?? {}) }
      if (state === null) {
        delete templateStates[itemId]
      } else {
        templateStates[itemId] = state
      }
      return {
        itemStates: { ...prev.itemStates, [templateId]: templateStates },
      }
    })
  },

  getItemState(templateId, itemId) {
    return get().itemStates[templateId]?.[itemId] ?? null
  },

  setItemNote(templateId, itemId, note) {
    set((prev) => {
      const templateNotes = { ...(prev.itemNotes[templateId] ?? {}) }
      if (note === "") {
        delete templateNotes[itemId]
      } else {
        templateNotes[itemId] = note
      }
      return {
        itemNotes: { ...prev.itemNotes, [templateId]: templateNotes },
      }
    })
  },

  getItemNote(templateId, itemId) {
    return get().itemNotes[templateId]?.[itemId] ?? ""
  },

  getStats(templateId, totalItems) {
    const states = get().itemStates[templateId] ?? {}
    const passed = Object.values(states).filter((s) => s === "passed").length
    const failed = Object.values(states).filter((s) => s === "failed").length
    const pending = totalItems - passed - failed
    const percent = calcProgress(passed, totalItems)
    return { passed, failed, pending, percent }
  },

  getProgress(templateId, totalItems) {
    return get().getStats(templateId, totalItems).percent
  },
}))
