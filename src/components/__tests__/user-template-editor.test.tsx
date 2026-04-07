import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { UserTemplateEditor } from "../user-template-editor"
import type { UserTemplateDetailDto } from "@/lib/checklists"

const mockPush = vi.fn()
const mockBack = vi.fn()
const mockRefresh = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, back: mockBack, refresh: mockRefresh }),
}))

const initialTemplate: UserTemplateDetailDto = {
  id: "tpl-1",
  title: "Existing Template",
  description: "Existing description",
  category: "DEPLOY",
  itemCount: 2,
  sourceId: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
  items: [
    { id: "i1", content: "Item one", order: 1, steps: [] },
    { id: "i2", content: "Item two", order: 2, steps: ["step a"] },
  ],
}

describe("UserTemplateEditor — create mode", () => {
  beforeEach(() => {
    mockPush.mockReset()
    mockBack.mockReset()
    mockRefresh.mockReset()
    vi.restoreAllMocks()
  })

  it("renders the create button in create mode", () => {
    render(<UserTemplateEditor />)
    expect(
      screen.getByRole("button", { name: /criar checklist/i })
    ).toBeInTheDocument()
  })

  it("shows validation error when title is empty", async () => {
    render(<UserTemplateEditor />)
    fireEvent.click(screen.getByRole("button", { name: /criar checklist/i }))
    await waitFor(() => {
      expect(
        screen.getByText("Título e categoria são obrigatórios.")
      ).toBeInTheDocument()
    })
  })

  it("shows validation error when no items have content", async () => {
    render(<UserTemplateEditor />)
    fireEvent.change(screen.getByPlaceholderText(/checklist de deploy/i), {
      target: { value: "My Title" },
    })
    fireEvent.change(screen.getByPlaceholderText(/deploy, mobile, api/i), {
      target: { value: "BACKEND" },
    })
    fireEvent.click(screen.getByRole("button", { name: /criar checklist/i }))
    await waitFor(() => {
      expect(
        screen.getByText("Adicione pelo menos um item.")
      ).toBeInTheDocument()
    })
  })

  it("submits POST request with correct payload and redirects", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: "new-1" }),
    })
    vi.stubGlobal("fetch", fetchMock)

    render(<UserTemplateEditor />)

    fireEvent.change(screen.getByPlaceholderText(/checklist de deploy/i), {
      target: { value: "New Checklist" },
    })
    fireEvent.change(screen.getByPlaceholderText(/deploy, mobile, api/i), {
      target: { value: "BACKEND" },
    })

    // Fill item content (first item is pre-rendered)
    const itemInputs = screen.getAllByPlaceholderText(/descreva o item/i)
    fireEvent.change(itemInputs[0], {
      target: { value: "Check DB connection" },
    })

    fireEvent.click(screen.getByRole("button", { name: /criar checklist/i }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/user-templates",
        expect.objectContaining({ method: "POST" })
      )
      const body = JSON.parse(fetchMock.mock.calls[0][1].body)
      expect(body.title).toBe("New Checklist")
      expect(body.category).toBe("BACKEND")
      expect(body.items[0].content).toBe("Check DB connection")
    })

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/my-checklists")
    })
  })

  it("shows error when API returns non-ok response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: "Forbidden" }),
      })
    )

    render(<UserTemplateEditor />)
    fireEvent.change(screen.getByPlaceholderText(/checklist de deploy/i), {
      target: { value: "T" },
    })
    fireEvent.change(screen.getByPlaceholderText(/deploy, mobile, api/i), {
      target: { value: "X" },
    })
    const itemInputs = screen.getAllByPlaceholderText(/descreva o item/i)
    fireEvent.change(itemInputs[0], { target: { value: "Item" } })

    fireEvent.click(screen.getByRole("button", { name: /criar checklist/i }))

    await waitFor(() => {
      expect(screen.getByText("Forbidden")).toBeInTheDocument()
    })
  })

  it("shows connection error when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")))

    render(<UserTemplateEditor />)
    fireEvent.change(screen.getByPlaceholderText(/checklist de deploy/i), {
      target: { value: "T" },
    })
    fireEvent.change(screen.getByPlaceholderText(/deploy, mobile, api/i), {
      target: { value: "X" },
    })
    const itemInputs = screen.getAllByPlaceholderText(/descreva o item/i)
    fireEvent.change(itemInputs[0], { target: { value: "Item" } })

    fireEvent.click(screen.getByRole("button", { name: /criar checklist/i }))

    await waitFor(() => {
      expect(
        screen.getByText("Erro de conexão. Tente novamente.")
      ).toBeInTheDocument()
    })
  })

  it("adds a new item when 'Adicionar item' is clicked", () => {
    render(<UserTemplateEditor />)
    const before = screen.getAllByPlaceholderText(/descreva o item/i).length
    fireEvent.click(screen.getByText("Adicionar item"))
    expect(screen.getAllByPlaceholderText(/descreva o item/i)).toHaveLength(
      before + 1
    )
  })

  it("removes an item when trash button is clicked", () => {
    render(<UserTemplateEditor />)
    // Add a second item first
    fireEvent.click(screen.getByText("Adicionar item"))
    const before = screen.getAllByRole("button", {
      name: /remover item/i,
    }).length
    fireEvent.click(screen.getAllByRole("button", { name: /remover item/i })[0])
    expect(
      screen.getAllByRole("button", { name: /remover item/i })
    ).toHaveLength(before - 1)
  })

  it("expands steps section when chevron is clicked", () => {
    render(<UserTemplateEditor />)
    expect(screen.queryByText(/passos/i)).not.toBeInTheDocument()
    fireEvent.click(
      screen.getAllByRole("button", { name: /adicionar steps/i })[0]
    )
    expect(screen.getByText(/passos/i)).toBeInTheDocument()
  })

  it("adds and removes steps when expanded", () => {
    render(<UserTemplateEditor />)
    fireEvent.click(
      screen.getAllByRole("button", { name: /adicionar steps/i })[0]
    )
    fireEvent.click(screen.getByText("Adicionar passo"))
    expect(screen.getAllByPlaceholderText(/passo de instrução/i)).toHaveLength(
      1
    )

    fireEvent.click(screen.getByRole("button", { name: /remover passo/i }))
    expect(
      screen.queryAllByPlaceholderText(/passo de instrução/i)
    ).toHaveLength(0)
  })

  it("updates step content when typing in step input", () => {
    render(<UserTemplateEditor />)
    fireEvent.click(
      screen.getAllByRole("button", { name: /adicionar steps/i })[0]
    )
    fireEvent.click(screen.getByText("Adicionar passo"))

    const stepInput = screen.getByPlaceholderText(/passo de instrução/i)
    fireEvent.change(stepInput, { target: { value: "run tests" } })
    expect(stepInput).toHaveValue("run tests")
  })

  it("includes empty description as undefined in payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: "new-1" }),
    })
    vi.stubGlobal("fetch", fetchMock)

    render(<UserTemplateEditor />)
    fireEvent.change(screen.getByPlaceholderText(/checklist de deploy/i), {
      target: { value: "My Title" },
    })
    fireEvent.change(screen.getByPlaceholderText(/deploy, mobile, api/i), {
      target: { value: "BACKEND" },
    })
    // leave description empty
    const itemInputs = screen.getAllByPlaceholderText(/descreva o item/i)
    fireEvent.change(itemInputs[0], { target: { value: "Item" } })

    fireEvent.click(screen.getByRole("button", { name: /criar checklist/i }))

    await waitFor(() => {
      const body = JSON.parse(fetchMock.mock.calls[0][1].body)
      expect(body.description).toBeUndefined()
    })
  })

  it("calls router.back when cancel is clicked", () => {
    render(<UserTemplateEditor />)
    fireEvent.click(screen.getByRole("button", { name: /cancelar/i }))
    expect(mockBack).toHaveBeenCalled()
  })
})

describe("UserTemplateEditor — edit mode", () => {
  beforeEach(() => {
    mockPush.mockReset()
    vi.restoreAllMocks()
  })

  it("renders 'Salvar alterações' in edit mode", () => {
    render(<UserTemplateEditor initial={initialTemplate} />)
    expect(
      screen.getByRole("button", { name: /salvar alterações/i })
    ).toBeInTheDocument()
  })

  it("pre-fills fields with initial data", () => {
    render(<UserTemplateEditor initial={initialTemplate} />)
    expect(screen.getByDisplayValue("Existing Template")).toBeInTheDocument()
    expect(screen.getByDisplayValue("DEPLOY")).toBeInTheDocument()
    expect(screen.getByDisplayValue("Item one")).toBeInTheDocument()
    expect(screen.getByDisplayValue("Item two")).toBeInTheDocument()
  })

  it("submits PATCH request with template id", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ id: "tpl-1" }),
    })
    vi.stubGlobal("fetch", fetchMock)

    render(<UserTemplateEditor initial={initialTemplate} />)
    fireEvent.click(screen.getByRole("button", { name: /salvar alterações/i }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/user-templates/tpl-1",
        expect.objectContaining({ method: "PATCH" })
      )
    })
  })
})
