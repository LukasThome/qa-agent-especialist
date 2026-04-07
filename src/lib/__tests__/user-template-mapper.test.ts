import { describe, it, expect } from "vitest"
import {
  toUserTemplateDto,
  toUserTemplateDetailDto,
} from "../user-template-mapper"

const baseTemplate = {
  id: "tpl-1",
  userId: "user-1",
  title: "My Template",
  description: "A description",
  category: "BACKEND",
  items: [
    { id: "i1", content: "First item", order: 2, steps: ["step a"] },
    { id: "i2", content: "Second item", order: 1, steps: [] },
    { id: "i3", content: "Third item", order: 3, steps: ["s1", "s2"] },
  ],
  sourceId: null,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-02T00:00:00Z"),
}

describe("toUserTemplateDto", () => {
  it("maps scalar fields", () => {
    const dto = toUserTemplateDto(baseTemplate)
    expect(dto.id).toBe("tpl-1")
    expect(dto.title).toBe("My Template")
    expect(dto.description).toBe("A description")
    expect(dto.category).toBe("BACKEND")
  })

  it("counts items correctly", () => {
    const dto = toUserTemplateDto(baseTemplate)
    expect(dto.itemCount).toBe(3)
  })

  it("returns null sourceId when not set", () => {
    const dto = toUserTemplateDto(baseTemplate)
    expect(dto.sourceId).toBeNull()
  })

  it("returns sourceId when set", () => {
    const dto = toUserTemplateDto({ ...baseTemplate, sourceId: "orig-1" })
    expect(dto.sourceId).toBe("orig-1")
  })

  it("returns null description when not set", () => {
    const dto = toUserTemplateDto({ ...baseTemplate, description: null })
    expect(dto.description).toBeNull()
  })

  it("serializes createdAt and updatedAt to ISO strings", () => {
    const dto = toUserTemplateDto(baseTemplate)
    expect(dto.createdAt).toBe("2026-01-01T00:00:00.000Z")
    expect(dto.updatedAt).toBe("2026-01-02T00:00:00.000Z")
  })

  it("returns zero itemCount when items is empty", () => {
    const dto = toUserTemplateDto({ ...baseTemplate, items: [] })
    expect(dto.itemCount).toBe(0)
  })
})

describe("toUserTemplateDetailDto", () => {
  it("includes all UserTemplateDto fields", () => {
    const dto = toUserTemplateDetailDto(baseTemplate)
    expect(dto.id).toBe("tpl-1")
    expect(dto.title).toBe("My Template")
    expect(dto.category).toBe("BACKEND")
    expect(dto.itemCount).toBe(3)
  })

  it("sorts items by order", () => {
    const dto = toUserTemplateDetailDto(baseTemplate)
    expect(dto.items.map((i) => i.order)).toEqual([1, 2, 3])
    expect(dto.items[0].content).toBe("Second item")
    expect(dto.items[1].content).toBe("First item")
    expect(dto.items[2].content).toBe("Third item")
  })

  it("maps item fields correctly including steps", () => {
    const dto = toUserTemplateDetailDto(baseTemplate)
    expect(dto.items[0]).toEqual({
      id: "i2",
      content: "Second item",
      order: 1,
      steps: [],
    })
    expect(dto.items[1].steps).toEqual(["step a"])
    expect(dto.items[2].steps).toEqual(["s1", "s2"])
  })

  it("returns empty items array when template has no items", () => {
    const dto = toUserTemplateDetailDto({ ...baseTemplate, items: [] })
    expect(dto.items).toEqual([])
  })

  it("does not mutate the original items array order", () => {
    const original = baseTemplate.items.map((i) => i.order)
    toUserTemplateDetailDto(baseTemplate)
    expect(baseTemplate.items.map((i) => i.order)).toEqual(original)
  })
})
