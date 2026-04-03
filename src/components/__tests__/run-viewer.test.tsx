import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { RunViewer } from "../run-viewer"
import type { RunDetailDto } from "@/lib/checklists"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}))

const MOCK_RUN: RunDetailDto = {
  id: "run-1",
  templateId: "tpl-1",
  title: "Checklist de Segurança",
  category: "SECURITY",
  itemCount: 3,
  passedCount: 0,
  failedCount: 0,
  completedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  items: [
    { id: "item-1", content: "Verificar CORS", order: 1 },
    { id: "item-2", content: "Validar JWT", order: 2 },
    {
      id: "item-3",
      content: "Testar rate limiting",
      order: 3,
      steps: ["Passo 1", "`curl {{URL}}/api`"],
    },
  ],
  itemResults: [],
}

function mockFetch(response: object = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      json: () => Promise.resolve(response),
    })
  )
}

describe("RunViewer", () => {
  beforeEach(() => {
    mockFetch()
    vi.restoreAllMocks()
  })

  it("renders all checklist items", () => {
    render(<RunViewer run={MOCK_RUN} />)
    expect(screen.getAllByTestId("checklist-item")).toHaveLength(3)
  })

  it("renders item content text", () => {
    render(<RunViewer run={MOCK_RUN} />)
    expect(screen.getByText("Verificar CORS")).toBeInTheDocument()
    expect(screen.getByText("Validar JWT")).toBeInTheDocument()
  })

  it("renders progress bar", () => {
    render(<RunViewer run={MOCK_RUN} />)
    expect(screen.getByTestId("progress-bar")).toBeInTheDocument()
  })

  it("renders export button", () => {
    render(<RunViewer run={MOCK_RUN} />)
    expect(screen.getByTestId("export-button")).toBeInTheDocument()
  })

  it("renders Finalizar button when run is not completed", () => {
    render(<RunViewer run={MOCK_RUN} />)
    expect(
      screen.getByRole("button", { name: /finalizar/i })
    ).toBeInTheDocument()
  })

  it("does not render Finalizar button when already completed", () => {
    const completedRun = {
      ...MOCK_RUN,
      completedAt: new Date().toISOString(),
    }
    render(<RunViewer run={completedRun} />)
    expect(
      screen.queryByRole("button", { name: /finalizar/i })
    ).not.toBeInTheDocument()
  })

  it("marks item as passed when pass button is clicked", () => {
    render(<RunViewer run={MOCK_RUN} />)
    const passBtn = screen.getAllByTestId("pass-button")[0]
    fireEvent.click(passBtn)
    expect(passBtn).toHaveAttribute("aria-pressed", "true")
  })

  it("marks item as failed when fail button is clicked", () => {
    render(<RunViewer run={MOCK_RUN} />)
    const failBtn = screen.getAllByTestId("fail-button")[0]
    fireEvent.click(failBtn)
    expect(failBtn).toHaveAttribute("aria-pressed", "true")
  })

  it("shows note textarea when item is marked as failed", () => {
    render(<RunViewer run={MOCK_RUN} />)
    fireEvent.click(screen.getAllByTestId("fail-button")[0])
    expect(screen.getByTestId("item-note-input")).toBeInTheDocument()
  })

  it("hides note textarea when failed item is reset to pending", () => {
    render(<RunViewer run={MOCK_RUN} />)
    const failBtn = screen.getAllByTestId("fail-button")[0]
    fireEvent.click(failBtn)
    fireEvent.click(failBtn)
    expect(screen.queryByTestId("item-note-input")).not.toBeInTheDocument()
  })

  it("resets item to pending when pass button clicked again", () => {
    render(<RunViewer run={MOCK_RUN} />)
    const passBtn = screen.getAllByTestId("pass-button")[0]
    fireEvent.click(passBtn)
    fireEvent.click(passBtn)
    expect(passBtn).toHaveAttribute("aria-pressed", "false")
  })

  it("shows expand button only for items with steps", () => {
    render(<RunViewer run={MOCK_RUN} />)
    expect(screen.getAllByTestId("expand-steps-button")).toHaveLength(1)
  })

  it("shows steps when expand button is clicked", () => {
    render(<RunViewer run={MOCK_RUN} />)
    fireEvent.click(screen.getByTestId("expand-steps-button"))
    expect(screen.getByTestId("item-steps")).toBeInTheDocument()
  })

  it("renders stats summary", () => {
    render(<RunViewer run={MOCK_RUN} />)
    expect(screen.getByTestId("stats-summary")).toBeInTheDocument()
  })

  it("initialises with passed items from itemResults", () => {
    const runWithResults: RunDetailDto = {
      ...MOCK_RUN,
      itemResults: [{ itemId: "item-1", state: "passed" }],
    }
    render(<RunViewer run={runWithResults} />)
    expect(screen.getAllByTestId("pass-button")[0]).toHaveAttribute(
      "aria-pressed",
      "true"
    )
  })

  it("schedules a save after state change", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: () => Promise.resolve({}) })
    vi.stubGlobal("fetch", fetchMock)

    render(<RunViewer run={MOCK_RUN} />)
    fireEvent.click(screen.getAllByTestId("pass-button")[0])

    await waitFor(
      () => {
        expect(fetchMock).toHaveBeenCalledWith(
          `/api/runs/${MOCK_RUN.id}`,
          expect.objectContaining({ method: "PATCH" })
        )
      },
      { timeout: 1200 }
    )
  })

  it("disables buttons when run is completed", () => {
    const completedRun = {
      ...MOCK_RUN,
      completedAt: new Date().toISOString(),
    }
    render(<RunViewer run={completedRun} />)
    screen.getAllByTestId("pass-button").forEach((btn) => {
      expect(btn).toBeDisabled()
    })
    screen.getAllByTestId("fail-button").forEach((btn) => {
      expect(btn).toBeDisabled()
    })
  })

  it("does not change state when clicking on a completed run", () => {
    const completedRun = {
      ...MOCK_RUN,
      completedAt: new Date().toISOString(),
    }
    render(<RunViewer run={completedRun} />)
    const passBtn = screen.getAllByTestId("pass-button")[0]
    fireEvent.click(passBtn)
    expect(passBtn).toHaveAttribute("aria-pressed", "false")
  })

  it("calls PATCH /api/runs/[id] with complete:true on Finalizar", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: () => Promise.resolve({}) })
    vi.stubGlobal("fetch", fetchMock)

    render(<RunViewer run={MOCK_RUN} />)
    fireEvent.click(screen.getByRole("button", { name: /finalizar/i }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        `/api/runs/${MOCK_RUN.id}`,
        expect.objectContaining({
          method: "PATCH",
          body: expect.stringContaining('"complete":true'),
        })
      )
    })
  })

  it("saves note when typed in textarea", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ json: () => Promise.resolve({}) })
    vi.stubGlobal("fetch", fetchMock)

    render(<RunViewer run={MOCK_RUN} />)
    fireEvent.click(screen.getAllByTestId("fail-button")[0])
    fireEvent.change(screen.getByTestId("item-note-input"), {
      target: { value: "falha detectada" },
    })

    await waitFor(
      () => {
        expect(fetchMock).toHaveBeenCalledWith(
          `/api/runs/${MOCK_RUN.id}`,
          expect.objectContaining({ method: "PATCH" })
        )
      },
      { timeout: 1200 }
    )
  })

  it("shows note as read-only text when run is completed and has note", () => {
    const completedRun: RunDetailDto = {
      ...MOCK_RUN,
      completedAt: new Date().toISOString(),
      itemResults: [{ itemId: "item-1", state: "failed", note: "erro grave" }],
    }
    render(<RunViewer run={completedRun} />)
    expect(screen.getByText("erro grave")).toBeInTheDocument()
    expect(screen.queryByTestId("item-note-input")).not.toBeInTheDocument()
  })

  it("triggers file download when export button is clicked", () => {
    const createObjectURL = vi.fn().mockReturnValue("blob:url")
    const revokeObjectURL = vi.fn()
    const click = vi.fn()
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL })
    vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
      if (tag === "a") {
        const el = document.createElementNS(
          "http://www.w3.org/1999/xhtml",
          "a"
        ) as HTMLAnchorElement
        el.click = click
        return el
      }
      return document.createElementNS("http://www.w3.org/1999/xhtml", tag)
    })

    render(<RunViewer run={MOCK_RUN} />)
    fireEvent.click(screen.getByTestId("export-button"))

    expect(createObjectURL).toHaveBeenCalled()
    expect(click).toHaveBeenCalled()
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:url")
  })
})
