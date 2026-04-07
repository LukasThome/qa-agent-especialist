import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { ForkTemplateModal } from "../fork-template-modal"

const mockPush = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}))

const templates = [
  {
    id: "tpl-1",
    title: "Security Checklist",
    category: "SECURITY",
    description: null,
    itemCount: 3,
    locale: "pt",
  },
  {
    id: "tpl-2",
    title: "Frontend Review",
    category: "FRONTEND",
    description: null,
    itemCount: 5,
    locale: "pt",
  },
]

describe("ForkTemplateModal", () => {
  beforeEach(() => {
    mockPush.mockReset()
    vi.restoreAllMocks()
  })

  it("calls onClose when X button is clicked", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ json: () => Promise.resolve(templates) })
    )
    const onClose = vi.fn()
    render(<ForkTemplateModal onClose={onClose} />)
    // The X button is the only button visible before templates load
    fireEvent.click(screen.getByRole("button"))
    expect(onClose).toHaveBeenCalled()
  })

  it("loads and displays templates", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ json: () => Promise.resolve(templates) })
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
      expect(screen.getByText("Frontend Review")).toBeInTheDocument()
    })
  })

  it("filters templates by search input", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ json: () => Promise.resolve(templates) })
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })

    fireEvent.change(screen.getByPlaceholderText(/buscar template/i), {
      target: { value: "Frontend" },
    })

    expect(screen.queryByText("Security Checklist")).not.toBeInTheDocument()
    expect(screen.getByText("Frontend Review")).toBeInTheDocument()
  })

  it("shows empty state when no templates match search", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ json: () => Promise.resolve(templates) })
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })

    fireEvent.change(screen.getByPlaceholderText(/buscar template/i), {
      target: { value: "zzznomatch" },
    })

    expect(screen.getByText(/nenhum template encontrado/i)).toBeInTheDocument()
  })

  it("navigates to /my-checklists/new?from=<id> when a template is clicked", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ json: () => Promise.resolve(templates) })
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText("Security Checklist"))
    expect(mockPush).toHaveBeenCalledWith("/my-checklists/new?from=tpl-1")
  })

  it("does not make API calls to user-templates when forking", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: () => Promise.resolve(templates) })
    vi.stubGlobal("fetch", fetchMock)
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText("Security Checklist"))
    // Only the initial /api/checklists call should have been made
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith("/api/checklists")
  })

  it("handles non-array response by showing empty state", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve({ error: "oops" }),
      })
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)
    await waitFor(() => {
      expect(
        screen.getByText(/nenhum template encontrado/i)
      ).toBeInTheDocument()
    })
  })

  it("uses fallback category colors for unknown category", async () => {
    const unknownCatTemplates = [
      {
        id: "tpl-x",
        title: "Custom Template",
        category: "UNKNOWN_CAT",
        description: null,
        itemCount: 1,
        locale: "pt",
      },
    ]
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve(unknownCatTemplates),
      })
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)
    await waitFor(() => {
      expect(screen.getByText("Custom Template")).toBeInTheDocument()
    })
  })

  it("shows loading skeletons while fetching templates", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})) // never resolves
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)
    const skeletons = document.querySelectorAll(".animate-pulse")
    expect(skeletons.length).toBeGreaterThan(0)
  })
})
