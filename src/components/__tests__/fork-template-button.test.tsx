import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { ForkTemplateButton } from "../fork-template-button"
import type { TemplateDetailDto } from "@/lib/checklists"

const mockPush = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}))

const template: TemplateDetailDto = {
  id: "tpl-1",
  title: "Security Checklist",
  description: "Security checks",
  category: "SECURITY",
  itemCount: 3,
  locale: "pt",
  items: [
    { id: "i1", content: "Check 1", order: 1, steps: ["step a"] },
    { id: "i2", content: "Check 2", order: 2, steps: [] },
  ],
}

describe("ForkTemplateButton", () => {
  beforeEach(() => {
    mockPush.mockReset()
  })

  it("renders the fork button", () => {
    render(<ForkTemplateButton template={template} />)
    expect(screen.getByTestId("fork-button")).toBeInTheDocument()
    expect(screen.getByText("Fork")).toBeInTheDocument()
  })

  it("navigates to /my-checklists/new?from=<id> when clicked", () => {
    render(<ForkTemplateButton template={template} />)
    fireEvent.click(screen.getByTestId("fork-button"))
    expect(mockPush).toHaveBeenCalledWith("/my-checklists/new?from=tpl-1")
  })

  it("does not make any API calls", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch")
    render(<ForkTemplateButton template={template} />)
    fireEvent.click(screen.getByTestId("fork-button"))
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
