import { create } from "zustand"
import { calcProgress } from "@/lib/checklists"

interface ChecklistState {
  // templateId → Set of checked itemIds
  checkedItems: Record<string, Set<string>>
  toggleItem: (templateId: string, itemId: string) => void
  isChecked: (templateId: string, itemId: string) => boolean
  getProgress: (templateId: string, totalItems: number) => number
  getCheckedCount: (templateId: string) => number
}

export const useChecklistStore = create<ChecklistState>((set, get) => ({
  checkedItems: {},

  toggleItem(templateId, itemId) {
    set((state) => {
      const current = new Set(state.checkedItems[templateId] ?? [])
      if (current.has(itemId)) {
        current.delete(itemId)
      } else {
        current.add(itemId)
      }
      return {
        checkedItems: { ...state.checkedItems, [templateId]: current },
      }
    })
  },

  isChecked(templateId, itemId) {
    return get().checkedItems[templateId]?.has(itemId) ?? false
  },

  getCheckedCount(templateId) {
    return get().checkedItems[templateId]?.size ?? 0
  },

  getProgress(templateId, totalItems) {
    const checkedCount = get().getCheckedCount(templateId)
    return calcProgress(checkedCount, totalItems)
  },
}))
