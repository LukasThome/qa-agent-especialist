export type Plan = "FREE" | "PREMIUM"

export type Feature =
  | "AI_CHAT"
  | "UNLIMITED_CHAT_HISTORY"
  | "SAVE_CHECKLIST_PROGRESS"
  | "EXPORT_CHECKLIST_PDF"

const PLAN_FEATURES: Record<Feature, Plan[]> = {
  AI_CHAT: ["FREE", "PREMIUM"],
  UNLIMITED_CHAT_HISTORY: ["PREMIUM"],
  SAVE_CHECKLIST_PROGRESS: ["PREMIUM"],
  EXPORT_CHECKLIST_PDF: ["PREMIUM"],
}

export function canAccess(userPlan: Plan, feature: Feature): boolean {
  return PLAN_FEATURES[feature].includes(userPlan)
}

export function assertAccess(userPlan: Plan, feature: Feature): void {
  if (!canAccess(userPlan, feature)) {
    throw new PlanLimitError(feature)
  }
}

export class PlanLimitError extends Error {
  code = "PLAN_LIMIT"
  requiredPlan: Plan = "PREMIUM"
  constructor(feature: Feature) {
    super(`Feature "${feature}" requires a PREMIUM plan.`)
  }
}
