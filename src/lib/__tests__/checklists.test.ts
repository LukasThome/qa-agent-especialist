import { describe, it, expect } from "vitest"
import {
  filterByCategory,
  formatCategory,
  calcProgress,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
  type TemplateDto,
} from "../checklists"

const TEMPLATES: TemplateDto[] = [
  {
    id: "1",
    title: "Checklist de Segurança de API",
    description: null,
    category: "SECURITY",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "2",
    title: "Checklist de Frontend",
    description: "Desc",
    category: "FRONTEND",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "3",
    title: "Checklist de Testes de Backend",
    description: "Desc",
    category: "BACKEND",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "4",
    title: "Checklist de Acessibilidade",
    description: "Desc",
    category: "ACCESSIBILITY",
    itemCount: 10,
    locale: "pt",
  },
  {
    id: "5",
    title: "Checklist de Performance",
    description: "Desc",
    category: "PERFORMANCE",
    itemCount: 10,
    locale: "pt",
  },
]

// ---------------------------------------------------------------------------
// filterByCategory
// ---------------------------------------------------------------------------

describe("filterByCategory", () => {
  it("returns all templates when category is null", () => {
    expect(filterByCategory(TEMPLATES, null)).toHaveLength(5)
  })

  it("returns all templates when category is empty string", () => {
    expect(filterByCategory(TEMPLATES, "")).toHaveLength(5)
  })

  it("returns all templates when category is undefined", () => {
    expect(filterByCategory(TEMPLATES, undefined)).toHaveLength(5)
  })

  it("filters by BACKEND (case-sensitive input)", () => {
    const result = filterByCategory(TEMPLATES, "BACKEND")
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe("Checklist de Testes de Backend")
  })

  it("filters by backend (lowercase input — normalised internally)", () => {
    const result = filterByCategory(TEMPLATES, "backend")
    expect(result).toHaveLength(1)
    expect(result[0].category).toBe("BACKEND")
  })

  it("filters by SECURITY", () => {
    const result = filterByCategory(TEMPLATES, "SECURITY")
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe("1")
  })

  it("filters by FRONTEND", () => {
    const result = filterByCategory(TEMPLATES, "FRONTEND")
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe("2")
  })

  it("filters by ACCESSIBILITY", () => {
    const result = filterByCategory(TEMPLATES, "ACCESSIBILITY")
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe("4")
  })

  it("filters by PERFORMANCE", () => {
    const result = filterByCategory(TEMPLATES, "PERFORMANCE")
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe("5")
  })

  it("returns empty array when no template matches the category", () => {
    expect(filterByCategory(TEMPLATES, "UNKNOWN")).toHaveLength(0)
  })

  it("does not mutate the original array", () => {
    const copy = [...TEMPLATES]
    filterByCategory(TEMPLATES, "BACKEND")
    expect(TEMPLATES).toEqual(copy)
  })
})

// ---------------------------------------------------------------------------
// formatCategory
// ---------------------------------------------------------------------------

describe("formatCategory", () => {
  it("returns 'Segurança' for SECURITY", () => {
    expect(formatCategory("SECURITY")).toBe("Segurança")
  })

  it("returns 'Frontend' for FRONTEND", () => {
    expect(formatCategory("FRONTEND")).toBe("Frontend")
  })

  it("returns 'Backend' for BACKEND", () => {
    expect(formatCategory("BACKEND")).toBe("Backend")
  })

  it("returns 'Acessibilidade' for ACCESSIBILITY", () => {
    expect(formatCategory("ACCESSIBILITY")).toBe("Acessibilidade")
  })

  it("returns 'Performance' for PERFORMANCE", () => {
    expect(formatCategory("PERFORMANCE")).toBe("Performance")
  })

  it("falls back to the raw key for unknown categories", () => {
    expect(formatCategory("UNKNOWN_CAT")).toBe("UNKNOWN_CAT")
  })
})

// ---------------------------------------------------------------------------
// calcProgress
// ---------------------------------------------------------------------------

describe("calcProgress", () => {
  it("returns 0 when totalItems is 0", () => {
    expect(calcProgress(0, 0)).toBe(0)
  })

  it("returns 0 when checkedCount is 0", () => {
    expect(calcProgress(0, 10)).toBe(0)
  })

  it("returns 100 when all items are checked", () => {
    expect(calcProgress(10, 10)).toBe(100)
  })

  it("returns 50 for half completion", () => {
    expect(calcProgress(5, 10)).toBe(50)
  })

  it("rounds to the nearest integer", () => {
    expect(calcProgress(1, 3)).toBe(33)
    expect(calcProgress(2, 3)).toBe(67)
  })
})

// ---------------------------------------------------------------------------
// CATEGORY_LABELS — completeness check
// ---------------------------------------------------------------------------

describe("CATEGORY_LABELS", () => {
  const expectedCategories = [
    "SECURITY",
    "FRONTEND",
    "BACKEND",
    "ACCESSIBILITY",
    "PERFORMANCE",
  ]

  it.each(expectedCategories)("has a label for %s", (category) => {
    expect(CATEGORY_LABELS[category]).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// CATEGORY_COLORS — completeness check
// ---------------------------------------------------------------------------

describe("CATEGORY_COLORS", () => {
  const expectedCategories = [
    "SECURITY",
    "FRONTEND",
    "BACKEND",
    "ACCESSIBILITY",
    "PERFORMANCE",
  ]

  it.each(expectedCategories)(
    "has badge and border classes for %s",
    (category) => {
      expect(CATEGORY_COLORS[category].badge).toBeTruthy()
      expect(CATEGORY_COLORS[category].border).toBeTruthy()
    }
  )
})
