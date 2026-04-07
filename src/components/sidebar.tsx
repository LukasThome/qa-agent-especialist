"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  MessageSquare,
  CheckSquare,
  LayoutDashboard,
  User,
  LogOut,
  Bot,
  ListChecks,
} from "lucide-react"
import type { Session } from "next-auth"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "Agente IA", icon: MessageSquare },
  { href: "/checklists", label: "Checklists", icon: CheckSquare },
  { href: "/my-checklists", label: "Meus Checklists", icon: ListChecks },
  { href: "/perfil", label: "Perfil", icon: User },
]

interface SidebarProps {
  session: Session
}

export function Sidebar({ session }: SidebarProps) {
  const pathname = usePathname()
  const plan = (session.user as { plan?: string }).plan ?? "FREE"

  return (
    <aside className="flex h-full w-64 flex-col border-r border-[#1a2d45] bg-[#0c1524]">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-[#1a2d45] px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#00d4ff] to-[#7c3aed]">
          <Bot size={20} className="text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#e8f4fd]">QA Agent</p>
          <p className="text-xs text-[#7a9bbc]">Specialist</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#00d4ff]/10 text-[#00d4ff]"
                      : "text-[#7a9bbc] hover:bg-[#111e30] hover:text-[#e8f4fd]"
                  }`}
                >
                  <Icon
                    size={18}
                    className={isActive ? "text-[#00d4ff]" : "text-[#7a9bbc]"}
                  />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User + Plan */}
      <div className="border-t border-[#1a2d45] p-4">
        <div className="mb-3 flex items-center gap-3">
          {session.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.user.image}
              alt={session.user.name ?? "Avatar"}
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111e30] text-sm font-medium text-[#e8f4fd]">
              {session.user?.name?.[0]?.toUpperCase() ?? "U"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#e8f4fd]">
              {session.user?.name}
            </p>
            <span
              className={`inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${
                plan === "PREMIUM"
                  ? "bg-[#7c3aed]/20 text-[#a78bfa]"
                  : "bg-[#111e30] text-[#7a9bbc]"
              }`}
            >
              {plan}
            </span>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#7a9bbc] transition-colors hover:bg-[#ef4444]/10 hover:text-[#ef4444]"
        >
          <LogOut size={16} />
          Sair
        </button>
      </div>
    </aside>
  )
}
