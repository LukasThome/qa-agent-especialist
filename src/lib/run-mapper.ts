import type {
  RunDto,
  RunDetailDto,
  TemplateItemDto,
  ItemResultDto,
} from "./checklists"

interface RunRecord {
  id: string
  templateId: string | null
  userTemplateId?: string | null
  title: string
  category: string
  itemCount: number
  itemResults: { itemId: string; state: string; note: string | null }[]
  completedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

interface TemplateItemRecord {
  id: string
  content: string
  order: number
  steps: string[]
}

export function toRunDto(run: RunRecord): RunDto {
  return {
    id: run.id,
    templateId: run.templateId ?? run.userTemplateId ?? "",
    title: run.title,
    category: run.category,
    itemCount: run.itemCount,
    passedCount: run.itemResults.filter((r) => r.state === "passed").length,
    failedCount: run.itemResults.filter((r) => r.state === "failed").length,
    completedAt: run.completedAt?.toISOString() ?? null,
    createdAt: run.createdAt.toISOString(),
    updatedAt: run.updatedAt.toISOString(),
  }
}

export function toRunDetailDto(
  run: RunRecord,
  items: TemplateItemRecord[]
): RunDetailDto {
  const sorted: TemplateItemDto[] = items
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((i) => ({
      id: i.id,
      content: i.content,
      order: i.order,
      steps: i.steps,
    }))

  const itemResults: ItemResultDto[] = run.itemResults.map((r) => ({
    itemId: r.itemId,
    state: r.state as "passed" | "failed",
    note: r.note ?? undefined,
  }))

  return { ...toRunDto(run), items: sorted, itemResults }
}
