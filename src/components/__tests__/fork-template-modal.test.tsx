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

const detail = {
  id: "tpl-1",
  title: "Security Checklist",
  description: "Security checks",
  category: "SECURITY",
  itemCount: 3,
  locale: "pt",
  items: [{ id: "i1", content: "Check 1", order: 1, steps: ["step a"] }],
}

function setupFetchMock(options: { failDetail?: boolean } = {}) {
  return vi.fn((url: string) => {
    if (url === "/api/checklists") {
      return Promise.resolve({
        json: () => Promise.resolve(templates),
      })
    }
    if (url.startsWith("/api/checklists/")) {
      return Promise.resolve({
        json: () => Promise.resolve(options.failDetail ? {} : detail),
      })
    }
    if (url === "/api/user-templates") {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ id: "new-tpl-1" }),
      })
    }
    return Promise.resolve({ ok: false, json: () => Promise.resolve({}) })
  })
}

describe("ForkTemplateModal", () => {
  beforeEach(() => {
    mockPush.mockReset()
    vi.restoreAllMocks()
  })

  it("calls onClose when X button is clicked", async () => {
    vi.stubGlobal("fetch", setupFetchMock())
    const onClose = vi.fn()
    render(<ForkTemplateModal onClose={onClose} />)
    fireEvent.click(screen.getByRole("button", { name: "" }))
    // The close button has no text content, check onClose was called
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it("loads and displays templates", async () => {
    vi.stubGlobal("fetch", setupFetchMock())
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
      expect(screen.getByText("Frontend Review")).toBeInTheDocument()
    })
  })

  it("filters templates by search input", async () => {
    vi.stubGlobal("fetch", setupFetchMock())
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
    vi.stubGlobal("fetch", setupFetchMock())
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })

    fireEvent.change(screen.getByPlaceholderText(/buscar template/i), {
      target: { value: "zzznomatch" },
    })

    expect(screen.getByText(/nenhum template encontrado/i)).toBeInTheDocument()
  })

  it("forks a template and redirects to edit page", async () => {
    vi.stubGlobal("fetch", setupFetchMock())
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText("Security Checklist"))

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/my-checklists/new-tpl-1/edit")
    })
  })

  it("shows error when fork API fails", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url === "/api/checklists") {
        return Promise.resolve({ json: () => Promise.resolve(templates) })
      }
      if (url.startsWith("/api/checklists/")) {
        return Promise.resolve({ json: () => Promise.resolve(detail) })
      }
      // user-templates POST fails
      return Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ error: "Limit reached" }),
      })
    })
    vi.stubGlobal("fetch", fetchMock)
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText("Security Checklist"))

    await waitFor(() => {
      expect(screen.getByText("Limit reached")).toBeInTheDocument()
    })
  })

  it("shows connection error when fetch throws", async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url === "/api/checklists") {
        return Promise.resolve({ json: () => Promise.resolve(templates) })
      }
      return Promise.reject(new Error("Network error"))
    })
    vi.stubGlobal("fetch", fetchMock)
    render(<ForkTemplateModal onClose={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText("Security Checklist"))

    await waitFor(() => {
      expect(
        screen.getByText("Erro de conexão. Tente novamente.")
      ).toBeInTheDocument()
    })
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
      vi.fn((url: string) => {
        if (url === "/api/checklists") {
          return Promise.resolve({
            json: () => Promise.resolve(unknownCatTemplates),
          })
        }
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              items: [{ content: "x", steps: undefined }],
            }),
        })
      })
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)
    await waitFor(() => {
      expect(screen.getByText("Custom Template")).toBeInTheDocument()
    })
  })

  it("handles missing items in fork detail response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) => {
        if (url === "/api/checklists") {
          return Promise.resolve({ json: () => Promise.resolve(templates) })
        }
        if (url.startsWith("/api/checklists/")) {
          // no items field
          return Promise.resolve({
            json: () => Promise.resolve({ description: "x" }),
          })
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: "new-1" }),
        })
      })
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)
    await waitFor(() => {
      expect(screen.getByText("Security Checklist")).toBeInTheDocument()
    })
    fireEvent.click(screen.getByText("Security Checklist"))
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/my-checklists/new-1/edit")
    })
  })

  it("shows loading skeletons while fetching templates", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})) // never resolves
    )
    render(<ForkTemplateModal onClose={vi.fn()} />)
    // 3 skeleton items should be rendered
    const skeletons = document.querySelectorAll(".animate-pulse")
    expect(skeletons.length).toBeGreaterThan(0)
  })
})
