import type {
  UserTemplateDto,
  UserTemplateDetailDto,
  TemplateItemDto,
} from "./checklists"

interface UserTemplateRecord {
  id: string
  userId: string
  title: string
  description: string | null
  category: string
  items: TemplateItemRecord[]
  sourceId: string | null
  createdAt: Date
  updatedAt: Date
}

interface TemplateItemRecord {
  id: string
  content: string
  order: number
  steps: string[]
}

export function toUserTemplateDto(t: UserTemplateRecord): UserTemplateDto {
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    category: t.category,
    itemCount: t.items.length,
    sourceId: t.sourceId,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }
}

export function toUserTemplateDetailDto(
  t: UserTemplateRecord
): UserTemplateDetailDto {
  const items: TemplateItemDto[] = t.items
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((i) => ({
      id: i.id,
      content: i.content,
      order: i.order,
      steps: i.steps,
    }))

  return { ...toUserTemplateDto(t), items }
}
