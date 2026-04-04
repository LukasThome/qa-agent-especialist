"use client"

import { signOut } from "next-auth/react"
import { LogOut } from "lucide-react"

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#7a9bbc] transition-colors hover:bg-[#ef4444]/10 hover:text-[#ef4444]"
    >
      <LogOut size={16} />
      Sair
    </button>
  )
}
