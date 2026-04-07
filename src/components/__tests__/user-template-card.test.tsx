import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { UserTemplateCard } from "../user-template-card"
import type { UserTemplateDto } from "@/lib/checklists"

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: React.ReactNode
  } & Record<string, unknown>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

const baseTemplate: UserTemplateDto = {
  id: "tpl-1",
  title: "My Template",
  description: "A useful checklist",
  category: "DEPLOY",
  itemCount: 5,
  sourceId: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
}

describe("UserTemplateCard", () => {
  it("renders the template title", () => {
    render(<UserTemplateCard template={baseTemplate} onDelete={vi.fn()} />)
    expect(screen.getByText("My Template")).toBeInTheDocument()
  })

  it("renders the category badge", () => {
    render(<UserTemplateCard template={baseTemplate} onDelete={vi.fn()} />)
    expect(screen.getByText("DEPLOY")).toBeInTheDocument()
  })

  it("renders the item count", () => {
    render(<UserTemplateCard template={baseTemplate} onDelete={vi.fn()} />)
    expect(screen.getByText("5 itens")).toBeInTheDocument()
  })

  it("renders the description when provided", () => {
    render(<UserTemplateCard template={baseTemplate} onDelete={vi.fn()} />)
    expect(screen.getByText("A useful checklist")).toBeInTheDocument()
  })

  it("does not render description when null", () => {
    render(
      <UserTemplateCard
        template={{ ...baseTemplate, description: null }}
        onDelete={vi.fn()}
      />
    )
    expect(screen.queryByText("A useful checklist")).not.toBeInTheDocument()
  })

  it("renders fork badge when sourceId is set", () => {
    render(
      <UserTemplateCard
        template={{ ...baseTemplate, sourceId: "orig-1" }}
        onDelete={vi.fn()}
      />
    )
    expect(screen.getByText("fork")).toBeInTheDocument()
  })

  it("does not render fork badge when sourceId is null", () => {
    render(<UserTemplateCard template={baseTemplate} onDelete={vi.fn()} />)
    expect(screen.queryByText("fork")).not.toBeInTheDocument()
  })

  it("edit link points to the correct URL", () => {
    render(<UserTemplateCard template={baseTemplate} onDelete={vi.fn()} />)
    const link = screen.getByTestId("edit-button")
    expect(link).toHaveAttribute("href", "/my-checklists/tpl-1/edit")
  })

  it("calls onDelete with template id when delete button is clicked", () => {
    const onDelete = vi.fn()
    render(<UserTemplateCard template={baseTemplate} onDelete={onDelete} />)
    fireEvent.click(screen.getByTestId("delete-button"))
    expect(onDelete).toHaveBeenCalledWith("tpl-1")
  })
})
