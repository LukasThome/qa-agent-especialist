import { describe, it, expect } from "vitest"
import { toRunDto, toRunDetailDto } from "../run-mapper"

const baseRun = {
  id: "run-1",
  templateId: "tpl-1",
  title: "My Run",
  category: "BACKEND",
  itemCount: 3,
  itemResults: [
    { itemId: "i1", state: "passed", note: null },
    { itemId: "i2", state: "failed", note: "broke" },
    { itemId: "i3", state: "passed", note: null },
  ],
  completedAt: null,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-02T00:00:00Z"),
}

describe("toRunDto", () => {
  it("uses userTemplateId when templateId is null", () => {
    const run = { ...baseRun, templateId: null, userTemplateId: "utpl-1" }
    const dto = toRunDto(run)
    expect(dto.templateId).toBe("utpl-1")
  })

  it("falls back to empty string when both templateId and userTemplateId are null", () => {
    const run = { ...baseRun, templateId: null, userTemplateId: null }
    const dto = toRunDto(run)
    expect(dto.templateId).toBe("")
  })

  it("maps scalar fields", () => {
    const dto = toRunDto(baseRun)
    expect(dto.id).toBe("run-1")
    expect(dto.templateId).toBe("tpl-1")
    expect(dto.title).toBe("My Run")
    expect(dto.category).toBe("BACKEND")
    expect(dto.itemCount).toBe(3)
  })

  it("counts passed and failed from itemResults", () => {
    const dto = toRunDto(baseRun)
    expect(dto.passedCount).toBe(2)
    expect(dto.failedCount).toBe(1)
  })

  it("returns null completedAt when not completed", () => {
    const dto = toRunDto(baseRun)
    expect(dto.completedAt).toBeNull()
  })

  it("serializes completedAt to ISO string when present", () => {
    const completed = {
      ...baseRun,
      completedAt: new Date("2026-01-03T12:00:00Z"),
    }
    const dto = toRunDto(completed)
    expect(dto.completedAt).toBe("2026-01-03T12:00:00.000Z")
  })

  it("serializes createdAt and updatedAt", () => {
    const dto = toRunDto(baseRun)
    expect(dto.createdAt).toBe("2026-01-01T00:00:00.000Z")
    expect(dto.updatedAt).toBe("2026-01-02T00:00:00.000Z")
  })

  it("returns zero counts when itemResults is empty", () => {
    const empty = { ...baseRun, itemResults: [] }
    const dto = toRunDto(empty)
    expect(dto.passedCount).toBe(0)
    expect(dto.failedCount).toBe(0)
  })
})

describe("toRunDetailDto", () => {
  const items = [
    { id: "i1", content: "First", order: 2, steps: [] },
    { id: "i2", content: "Second", order: 1, steps: ["step a"] },
    { id: "i3", content: "Third", order: 3, steps: [] },
  ]

  it("includes all RunDto fields", () => {
    const dto = toRunDetailDto(baseRun, items)
    expect(dto.id).toBe("run-1")
    expect(dto.passedCount).toBe(2)
    expect(dto.failedCount).toBe(1)
  })

  it("sorts items by order", () => {
    const dto = toRunDetailDto(baseRun, items)
    expect(dto.items.map((i) => i.order)).toEqual([1, 2, 3])
    expect(dto.items[0].content).toBe("Second")
    expect(dto.items[1].content).toBe("First")
  })

  it("maps item fields correctly", () => {
    const dto = toRunDetailDto(baseRun, items)
    expect(dto.items[0]).toEqual({
      id: "i2",
      content: "Second",
      order: 1,
      steps: ["step a"],
    })
  })

  it("maps itemResults with correct state cast", () => {
    const dto = toRunDetailDto(baseRun, items)
    expect(dto.itemResults).toHaveLength(3)
    expect(dto.itemResults[0]).toEqual({
      itemId: "i1",
      state: "passed",
      note: undefined,
    })
    expect(dto.itemResults[1]).toEqual({
      itemId: "i2",
      state: "failed",
      note: "broke",
    })
  })

  it("converts null note to undefined", () => {
    const dto = toRunDetailDto(baseRun, items)
    const r = dto.itemResults.find((r) => r.itemId === "i1")!
    expect(r.note).toBeUndefined()
  })

  it("handles empty items array", () => {
    const dto = toRunDetailDto(baseRun, [])
    expect(dto.items).toEqual([])
  })

  it("does not mutate the original items array", () => {
    const original = [...items]
    toRunDetailDto(baseRun, items)
    expect(items.map((i) => i.order)).toEqual(original.map((i) => i.order))
  })
})
