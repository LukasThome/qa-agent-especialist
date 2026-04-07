import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { StartRunButton } from "../start-run-button"

const mockPush = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}))

describe("StartRunButton", () => {
  beforeEach(() => {
    mockPush.mockReset()
    vi.restoreAllMocks()
  })

  it("renders the button with default text", () => {
    render(<StartRunButton templateId="tpl-1" />)
    expect(
      screen.getByRole("button", { name: /iniciar checklist/i })
    ).toBeInTheDocument()
  })

  it("redirects to the run page on successful API response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve({ id: "run-abc" }),
      })
    )

    render(<StartRunButton templateId="tpl-1" />)
    fireEvent.click(screen.getByRole("button"))

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/runs/run-abc")
    })
  })

  it("posts to /api/runs with the templateId", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ id: "run-x" }),
    })
    vi.stubGlobal("fetch", fetchMock)

    render(<StartRunButton templateId="tpl-99" />)
    fireEvent.click(screen.getByRole("button"))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/runs",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ templateId: "tpl-99" }),
        })
      )
    })
  })

  it("posts userTemplateId when provided instead of templateId", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ id: "run-u1" }),
    })
    vi.stubGlobal("fetch", fetchMock)

    render(<StartRunButton userTemplateId="utpl-42" />)
    fireEvent.click(screen.getByRole("button"))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/runs",
        expect.objectContaining({
          body: JSON.stringify({ userTemplateId: "utpl-42" }),
        })
      )
      expect(mockPush).toHaveBeenCalledWith("/runs/run-u1")
    })
  })

  it("does not redirect when API returns no id", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve({}),
      })
    )

    render(<StartRunButton templateId="tpl-1" />)
    fireEvent.click(screen.getByRole("button"))

    await waitFor(() => {
      expect(mockPush).not.toHaveBeenCalled()
    })
  })
})
