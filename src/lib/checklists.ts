export const CATEGORY_LABELS: Record<string, string> = {
  SECURITY: "Segurança",
  FRONTEND: "Frontend",
  BACKEND: "Backend",
  ACCESSIBILITY: "Acessibilidade",
  PERFORMANCE: "Performance",
}

// Tailwind classes for category badges (bg + text + border)
export const CATEGORY_COLORS: Record<
  string,
  { badge: string; border: string }
> = {
  SECURITY: {
    badge: "bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/20",
    border: "border-[#ef4444]/30",
  },
  FRONTEND: {
    badge: "bg-[#00d4ff]/10 text-[#00d4ff] border border-[#00d4ff]/20",
    border: "border-[#00d4ff]/30",
  },
  BACKEND: {
    badge: "bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20",
    border: "border-[#10b981]/30",
  },
  ACCESSIBILITY: {
    badge: "bg-[#7c3aed]/10 text-[#a78bfa] border border-[#7c3aed]/20",
    border: "border-[#7c3aed]/30",
  },
  PERFORMANCE: {
    badge: "bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/20",
    border: "border-[#f59e0b]/30",
  },
}

export interface TemplateItemDto {
  id: string
  content: string
  order: number
  steps?: string[]
}

export interface TemplateDto {
  id: string
  title: string
  description: string | null
  category: string
  itemCount: number
  locale: string
}

export interface TemplateDetailDto extends TemplateDto {
  items: TemplateItemDto[]
}

export interface ItemResultDto {
  itemId: string
  state: "passed" | "failed"
  note?: string
}

export interface RunDto {
  id: string
  templateId: string
  title: string
  category: string
  itemCount: number
  passedCount: number
  failedCount: number
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface RunDetailDto extends RunDto {
  items: TemplateItemDto[]
  itemResults: ItemResultDto[]
}

// ─── User Templates ───────────────────────────────────────────────────────────

export interface UserTemplateItemInput {
  content: string
  steps: string[]
}

export interface UserTemplateDto {
  id: string
  title: string
  description: string | null
  category: string
  itemCount: number
  sourceId: string | null
  createdAt: string
  updatedAt: string
}

export interface UserTemplateDetailDto extends UserTemplateDto {
  items: TemplateItemDto[]
}

/**
 * Returns a Tailwind text color class based on approval rate thresholds.
 */
export function approvalRateColor(rate: number): string {
  if (rate >= 80) return "text-green-400"
  if (rate >= 50) return "text-amber-400"
  return "text-red-400"
}

/**
 * Filters a list of templates by category (case-insensitive).
 * Returns all templates if category is null or empty.
 */
export function filterByCategory(
  templates: TemplateDto[],
  category: string | null | undefined
): TemplateDto[] {
  if (!category) return templates
  const upper = category.toUpperCase()
  return templates.filter((t) => t.category === upper)
}

/**
 * Returns the display label for a category key.
 * Falls back to the raw key if unknown.
 */
export function formatCategory(category: string): string {
  return CATEGORY_LABELS[category] ?? category
}

/**
 * Calculates the completion percentage (0–100) given checked item count
 * and total item count. Returns 0 if totalItems is 0.
 */
export function calcProgress(checkedCount: number, totalItems: number): number {
  if (totalItems === 0) return 0
  return Math.round((checkedCount / totalItems) * 100)
}
