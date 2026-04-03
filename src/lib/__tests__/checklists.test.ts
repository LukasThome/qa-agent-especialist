import { describe, it, expect } from "vitest"
import {
  approvalRateColor,
  filterByCategory,
  formatCategory,
  calcProgress,
} from "../checklists"

describe("approvalRateColor", () => {
  it("returns green for rate >= 80", () => {
    expect(approvalRateColor(80)).toBe("text-green-400")
    expect(approvalRateColor(100)).toBe("text-green-400")
  })

  it("returns amber for rate between 50 and 79", () => {
    expect(approvalRateColor(50)).toBe("text-amber-400")
    expect(approvalRateColor(79)).toBe("text-amber-400")
  })

  it("returns red for rate below 50", () => {
    expect(approvalRateColor(0)).toBe("text-red-400")
    expect(approvalRateColor(49)).toBe("text-red-400")
  })
})

describe("filterByCategory", () => {
  const templates = [
    {
      id: "1",
      title: "A",
      description: null,
      category: "FRONTEND",
      itemCount: 1,
      locale: "pt",
    },
    {
      id: "2",
      title: "B",
      description: null,
      category: "BACKEND",
      itemCount: 1,
      locale: "pt",
    },
    {
      id: "3",
      title: "C",
      description: null,
      category: "SECURITY",
      itemCount: 1,
      locale: "pt",
    },
  ]

  it("returns all templates when category is null", () => {
    expect(filterByCategory(templates, null)).toHaveLength(3)
  })

  it("filters by category", () => {
    const result = filterByCategory(templates, "BACKEND")
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe("2")
  })

  it("is case-insensitive", () => {
    expect(filterByCategory(templates, "frontend")).toHaveLength(1)
  })
})

describe("formatCategory", () => {
  it("returns human-readable label", () => {
    expect(formatCategory("SECURITY")).toBe("Segurança")
    expect(formatCategory("FRONTEND")).toBe("Frontend")
  })

  it("falls back to raw key for unknown category", () => {
    expect(formatCategory("UNKNOWN")).toBe("UNKNOWN")
  })
})

describe("calcProgress", () => {
  it("returns 0 when totalItems is 0", () => {
    expect(calcProgress(0, 0)).toBe(0)
  })

  it("calculates percentage correctly", () => {
    expect(calcProgress(1, 4)).toBe(25)
    expect(calcProgress(3, 4)).toBe(75)
    expect(calcProgress(4, 4)).toBe(100)
  })
})
