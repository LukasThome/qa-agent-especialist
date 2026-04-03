import { describe, it, expect, beforeEach } from "vitest"
import { useChecklistStore } from "../checklist-store"

beforeEach(() => {
  useChecklistStore.setState({ itemStates: {}, itemNotes: {} })
})

describe("setItemState / getItemState", () => {
  it("marks an item as passed", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    expect(useChecklistStore.getState().getItemState("tmpl-1", "item-a")).toBe(
      "passed"
    )
  })

  it("marks an item as failed", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "failed")
    expect(useChecklistStore.getState().getItemState("tmpl-1", "item-a")).toBe(
      "failed"
    )
  })

  it("resets an item to null (pending)", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", null)
    expect(
      useChecklistStore.getState().getItemState("tmpl-1", "item-a")
    ).toBeNull()
  })

  it("switches state from passed to failed", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "failed")
    expect(useChecklistStore.getState().getItemState("tmpl-1", "item-a")).toBe(
      "failed"
    )
  })

  it("keeps items from different templates independent", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    expect(
      useChecklistStore.getState().getItemState("tmpl-2", "item-a")
    ).toBeNull()
  })

  it("returns null for an item that was never set", () => {
    expect(
      useChecklistStore.getState().getItemState("tmpl-1", "item-x")
    ).toBeNull()
  })

  it("keeps other items in the same template untouched", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    useChecklistStore.getState().setItemState("tmpl-1", "item-b", "failed")
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", null)
    expect(useChecklistStore.getState().getItemState("tmpl-1", "item-b")).toBe(
      "failed"
    )
  })
})

describe("setItemNote / getItemNote", () => {
  it("saves a note for a failed item", () => {
    useChecklistStore.getState().setItemNote("tmpl-1", "item-a", "Falhou no IE")
    expect(useChecklistStore.getState().getItemNote("tmpl-1", "item-a")).toBe(
      "Falhou no IE"
    )
  })

  it("returns empty string when no note exists", () => {
    expect(useChecklistStore.getState().getItemNote("tmpl-1", "item-x")).toBe(
      ""
    )
  })

  it("clears a note when set to empty string", () => {
    useChecklistStore.getState().setItemNote("tmpl-1", "item-a", "Falhou")
    useChecklistStore.getState().setItemNote("tmpl-1", "item-a", "")
    expect(useChecklistStore.getState().getItemNote("tmpl-1", "item-a")).toBe(
      ""
    )
  })

  it("keeps notes from different templates independent", () => {
    useChecklistStore.getState().setItemNote("tmpl-1", "item-a", "Nota A")
    expect(useChecklistStore.getState().getItemNote("tmpl-2", "item-a")).toBe(
      ""
    )
  })
})

describe("getStats", () => {
  it("returns all pending when no states are set", () => {
    const stats = useChecklistStore.getState().getStats("tmpl-1", 5)
    expect(stats).toEqual({ passed: 0, failed: 0, pending: 5, percent: 0 })
  })

  it("counts passed, failed and pending correctly", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    useChecklistStore.getState().setItemState("tmpl-1", "item-b", "passed")
    useChecklistStore.getState().setItemState("tmpl-1", "item-c", "failed")
    const stats = useChecklistStore.getState().getStats("tmpl-1", 5)
    expect(stats.passed).toBe(2)
    expect(stats.failed).toBe(1)
    expect(stats.pending).toBe(2)
  })

  it("percent is based on passed / total", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    const stats = useChecklistStore.getState().getStats("tmpl-1", 4)
    expect(stats.percent).toBe(25)
  })

  it("returns 100% when all items passed", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    const stats = useChecklistStore.getState().getStats("tmpl-1", 1)
    expect(stats.percent).toBe(100)
  })

  it("returns 0% when totalItems is 0", () => {
    const stats = useChecklistStore.getState().getStats("tmpl-1", 0)
    expect(stats.percent).toBe(0)
  })
})

describe("getProgress", () => {
  it("returns 0 when nothing is set", () => {
    expect(useChecklistStore.getState().getProgress("tmpl-1", 10)).toBe(0)
  })

  it("returns 100 when all items passed", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "passed")
    expect(useChecklistStore.getState().getProgress("tmpl-1", 1)).toBe(100)
  })

  it("failed items do not count toward progress", () => {
    useChecklistStore.getState().setItemState("tmpl-1", "item-a", "failed")
    expect(useChecklistStore.getState().getProgress("tmpl-1", 2)).toBe(0)
  })
})
