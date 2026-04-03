import { describe, it, expect, beforeEach } from "vitest"
import { useChecklistStore } from "../checklist-store"

beforeEach(() => {
  useChecklistStore.setState({ checkedItems: {} })
})

describe("toggleItem", () => {
  it("marks an item as checked", () => {
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    expect(useChecklistStore.getState().isChecked("tmpl-1", "item-a")).toBe(
      true
    )
  })

  it("unchecks an already-checked item", () => {
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    expect(useChecklistStore.getState().isChecked("tmpl-1", "item-a")).toBe(
      false
    )
  })

  it("keeps items from different templates independent", () => {
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    expect(useChecklistStore.getState().isChecked("tmpl-2", "item-a")).toBe(
      false
    )
  })

  it("keeps other items in the same template untouched", () => {
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    useChecklistStore.getState().toggleItem("tmpl-1", "item-b")
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a") // uncheck a
    expect(useChecklistStore.getState().isChecked("tmpl-1", "item-b")).toBe(
      true
    )
  })
})

describe("isChecked", () => {
  it("returns false for an item that has never been toggled", () => {
    expect(useChecklistStore.getState().isChecked("tmpl-1", "item-x")).toBe(
      false
    )
  })

  it("returns false for an unknown template", () => {
    expect(useChecklistStore.getState().isChecked("unknown", "item-x")).toBe(
      false
    )
  })
})

describe("getCheckedCount", () => {
  it("returns 0 when no items are checked", () => {
    expect(useChecklistStore.getState().getCheckedCount("tmpl-1")).toBe(0)
  })

  it("returns the correct count after checking items", () => {
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    useChecklistStore.getState().toggleItem("tmpl-1", "item-b")
    expect(useChecklistStore.getState().getCheckedCount("tmpl-1")).toBe(2)
  })

  it("decrements when an item is unchecked", () => {
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    useChecklistStore.getState().toggleItem("tmpl-1", "item-b")
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    expect(useChecklistStore.getState().getCheckedCount("tmpl-1")).toBe(1)
  })
})

describe("getProgress", () => {
  it("returns 0 when nothing is checked", () => {
    expect(useChecklistStore.getState().getProgress("tmpl-1", 10)).toBe(0)
  })

  it("returns 100 when all items are checked", () => {
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    expect(useChecklistStore.getState().getProgress("tmpl-1", 1)).toBe(100)
  })

  it("returns 50 for half completion", () => {
    useChecklistStore.getState().toggleItem("tmpl-1", "item-a")
    expect(useChecklistStore.getState().getProgress("tmpl-1", 2)).toBe(50)
  })

  it("returns 0 when totalItems is 0", () => {
    expect(useChecklistStore.getState().getProgress("tmpl-1", 0)).toBe(0)
  })
})
