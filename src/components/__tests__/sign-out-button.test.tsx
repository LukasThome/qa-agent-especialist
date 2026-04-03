import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { SignOutButton } from "../sign-out-button"

vi.mock("next-auth/react", () => ({
  signOut: vi.fn(),
}))

import { signOut } from "next-auth/react"

describe("SignOutButton", () => {
  it("renders the button", () => {
    render(<SignOutButton />)
    expect(screen.getByRole("button")).toBeInTheDocument()
  })

  it("calls signOut with /login callback on click", () => {
    render(<SignOutButton />)
    fireEvent.click(screen.getByRole("button"))
    expect(signOut).toHaveBeenCalledWith({ callbackUrl: "/login" })
  })
})
