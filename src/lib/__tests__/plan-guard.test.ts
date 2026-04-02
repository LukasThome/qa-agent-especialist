import { describe, it, expect } from "vitest"
import {
  canAccess,
  assertAccess,
  PlanLimitError,
  type Plan,
  type Feature,
} from "../plan-guard"

describe("canAccess", () => {
  it("FREE can access AI_CHAT", () => {
    expect(canAccess("FREE", "AI_CHAT")).toBe(true)
  })

  it("PREMIUM can access AI_CHAT", () => {
    expect(canAccess("PREMIUM", "AI_CHAT")).toBe(true)
  })

  it("FREE cannot access UNLIMITED_CHAT_HISTORY", () => {
    expect(canAccess("FREE", "UNLIMITED_CHAT_HISTORY")).toBe(false)
  })

  it("PREMIUM can access UNLIMITED_CHAT_HISTORY", () => {
    expect(canAccess("PREMIUM", "UNLIMITED_CHAT_HISTORY")).toBe(true)
  })

  it("FREE cannot access SAVE_CHECKLIST_PROGRESS", () => {
    expect(canAccess("FREE", "SAVE_CHECKLIST_PROGRESS")).toBe(false)
  })

  it("PREMIUM can access SAVE_CHECKLIST_PROGRESS", () => {
    expect(canAccess("PREMIUM", "SAVE_CHECKLIST_PROGRESS")).toBe(true)
  })

  it("FREE cannot access EXPORT_CHECKLIST_PDF", () => {
    expect(canAccess("FREE", "EXPORT_CHECKLIST_PDF")).toBe(false)
  })

  it("PREMIUM can access EXPORT_CHECKLIST_PDF", () => {
    expect(canAccess("PREMIUM", "EXPORT_CHECKLIST_PDF")).toBe(true)
  })
})

describe("assertAccess", () => {
  it("does not throw when access is allowed", () => {
    expect(() => assertAccess("FREE", "AI_CHAT")).not.toThrow()
    expect(() =>
      assertAccess("PREMIUM", "UNLIMITED_CHAT_HISTORY")
    ).not.toThrow()
  })

  it("throws PlanLimitError when access is denied", () => {
    expect(() => assertAccess("FREE", "UNLIMITED_CHAT_HISTORY")).toThrow(
      PlanLimitError
    )
  })

  it("throws with the correct message", () => {
    expect(() => assertAccess("FREE", "EXPORT_CHECKLIST_PDF")).toThrow(
      'Feature "EXPORT_CHECKLIST_PDF" requires a PREMIUM plan.'
    )
  })
})

describe("PlanLimitError", () => {
  it("has code PLAN_LIMIT", () => {
    const err = new PlanLimitError("SAVE_CHECKLIST_PROGRESS")
    expect(err.code).toBe("PLAN_LIMIT")
  })

  it("has requiredPlan PREMIUM", () => {
    const err = new PlanLimitError("SAVE_CHECKLIST_PROGRESS")
    expect(err.requiredPlan).toBe("PREMIUM")
  })

  it("is an instance of Error", () => {
    const err = new PlanLimitError("AI_CHAT")
    expect(err).toBeInstanceOf(Error)
  })
})

describe("canAccess — all plans x features matrix", () => {
  const plans: Plan[] = ["FREE", "PREMIUM"]
  const premiumOnly: Feature[] = [
    "UNLIMITED_CHAT_HISTORY",
    "SAVE_CHECKLIST_PROGRESS",
    "EXPORT_CHECKLIST_PDF",
  ]

  plans.forEach((plan) => {
    premiumOnly.forEach((feature) => {
      it(`${plan} ${plan === "PREMIUM" ? "can" : "cannot"} access ${feature}`, () => {
        expect(canAccess(plan, feature)).toBe(plan === "PREMIUM")
      })
    })
  })
})
