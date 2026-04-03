import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { render, screen, fireEvent, act } from "@testing-library/react"
import {
  CopyButton,
  renderCodeText,
  renderStepText,
} from "../checklist-render-utils"

describe("renderCodeText", () => {
  it("renders plain text without modification", () => {
    const result = renderCodeText("plain text")
    const { container } = render(<>{result}</>)
    expect(container).toHaveTextContent("plain text")
  })

  it("wraps {{PARAM}} in amber span", () => {
    const result = renderCodeText("prefix {{BASE_URL}} suffix")
    const { container } = render(<>{result}</>)
    const span = container.querySelector("span.text-amber-400")
    expect(span).toHaveTextContent("{{BASE_URL}}")
  })

  it("handles multiple params", () => {
    const result = renderCodeText("{{A}} and {{B}}")
    const { container } = render(<>{result}</>)
    const spans = container.querySelectorAll("span.text-amber-400")
    expect(spans).toHaveLength(2)
  })
})

describe("renderStepText", () => {
  it("renders plain text", () => {
    const result = renderStepText("plain text")
    const { container } = render(<>{result}</>)
    expect(container).toHaveTextContent("plain text")
  })

  it("wraps {{PARAM}} in amber mono span", () => {
    const result = renderStepText("use {{TOKEN}} here")
    const { container } = render(<>{result}</>)
    const span = container.querySelector("span.text-amber-400")
    expect(span).toHaveTextContent("{{TOKEN}}")
  })

  it("wraps `code` in blue code element", () => {
    const result = renderStepText("run `npm install`")
    const { container } = render(<>{result}</>)
    const code = container.querySelector("code")
    expect(code).toHaveTextContent("npm install")
  })

  it("handles mixed params and code", () => {
    const result = renderStepText("`curl {{URL}}`")
    const { container } = render(<>{result}</>)
    // the whole thing is a code block — no, wait: "`curl {{URL}}`" matches the backtick rule as a whole
    // since it starts with ` and ends with `
    const code = container.querySelector("code")
    expect(code).toBeInTheDocument()
  })
})

describe("CopyButton", () => {
  beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      writable: true,
    })
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("renders with Copy icon initially", () => {
    render(<CopyButton text="hello" />)
    expect(screen.getByRole("button", { name: "Copiar" })).toBeInTheDocument()
  })

  it("calls clipboard.writeText with the provided text", () => {
    render(<CopyButton text="copy me" />)
    fireEvent.click(screen.getByRole("button"))
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("copy me")
  })

  it("reverts icon back after 2 seconds", async () => {
    render(<CopyButton text="x" />)
    fireEvent.click(screen.getByRole("button"))
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByRole("button", { name: "Copiar" })).toBeInTheDocument()
  })
})
