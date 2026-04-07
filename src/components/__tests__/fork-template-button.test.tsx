import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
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
    vi.restoreAllMocks()
  })

  it("renders the fork button", () => {
    render(<ForkTemplateButton template={template} />)
    expect(screen.getByTestId("fork-button")).toBeInTheDocument()
    expect(screen.getByText("Fork")).toBeInTheDocument()
  })

  it("redirects to edit page after successful fork", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ id: "new-tpl-1" }),
      })
    )

    render(<ForkTemplateButton template={template} />)
    fireEvent.click(screen.getByTestId("fork-button"))

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/my-checklists/new-tpl-1/edit")
    })
  })

  it("posts correct payload to /api/user-templates", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: "new-tpl-1" }),
    })
    vi.stubGlobal("fetch", fetchMock)

    render(<ForkTemplateButton template={template} />)
    fireEvent.click(screen.getByTestId("fork-button"))

    await waitFor(() => {
      const [url, opts] = fetchMock.mock.calls[0]
      expect(url).toBe("/api/user-templates")
      const body = JSON.parse(opts.body)
      expect(body.title).toBe("Security Checklist (cópia)")
      expect(body.category).toBe("SECURITY")
      expect(body.sourceId).toBe("tpl-1")
      expect(body.items).toHaveLength(2)
      expect(body.items[0].steps).toEqual(["step a"])
    })
  })

  it("defaults steps to [] when item has no steps", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: "new-tpl-1" }),
    })
    vi.stubGlobal("fetch", fetchMock)

    const noStepsTemplate = {
      ...template,
      items: [{ id: "i1", content: "Check 1", order: 1 }],
    }
    render(<ForkTemplateButton template={noStepsTemplate as typeof template} />)
    fireEvent.click(screen.getByTestId("fork-button"))

    await waitFor(() => {
      const body = JSON.parse(fetchMock.mock.calls[0][1].body)
      expect(body.items[0].steps).toEqual([])
    })
  })

  it("shows error message when API returns non-ok response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: "Quota exceeded" }),
      })
    )

    render(<ForkTemplateButton template={template} />)
    fireEvent.click(screen.getByTestId("fork-button"))

    await waitFor(() => {
      expect(screen.getByText("Quota exceeded")).toBeInTheDocument()
    })
    expect(mockPush).not.toHaveBeenCalled()
  })

  it("shows fallback error message when API response has no error field", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({}),
      })
    )

    render(<ForkTemplateButton template={template} />)
    fireEvent.click(screen.getByTestId("fork-button"))

    await waitFor(() => {
      expect(screen.getByText("Erro ao copiar template.")).toBeInTheDocument()
    })
  })

  it("shows connection error when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network down")))

    render(<ForkTemplateButton template={template} />)
    fireEvent.click(screen.getByTestId("fork-button"))

    await waitFor(() => {
      expect(
        screen.getByText("Erro de conexão. Tente novamente.")
      ).toBeInTheDocument()
    })
  })

  it("shows loading text while forking", async () => {
    let resolve: (v: unknown) => void
    const promise = new Promise((r) => {
      resolve = r
    })
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(promise))

    render(<ForkTemplateButton template={template} />)
    fireEvent.click(screen.getByTestId("fork-button"))

    expect(screen.getByText("Copiando…")).toBeInTheDocument()
    expect(screen.getByTestId("fork-button")).toBeDisabled()

    resolve!({ ok: true, json: () => Promise.resolve({ id: "x" }) })
  })
})
