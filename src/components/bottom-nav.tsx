"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  MessageSquare,
  CheckSquare,
  LayoutDashboard,
  User,
  ListChecks,
} from "lucide-react"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/checklists", label: "Checklists", icon: CheckSquare },
  { href: "/my-checklists", label: "Meus", icon: ListChecks },
  { href: "/chat", label: "Agente", icon: MessageSquare },
  { href: "/perfil", label: "Perfil", icon: User },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed right-0 bottom-0 left-0 z-50 border-t border-[#1a2d45] bg-[#0c1524] md:hidden">
      <ul className="flex items-center justify-around px-2 py-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href)
          return (
            <li key={href}>
              <Link
                href={href}
                className={`flex flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive ? "text-[#00d4ff]" : "text-[#7a9bbc]"
                }`}
              >
                <Icon size={20} />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
