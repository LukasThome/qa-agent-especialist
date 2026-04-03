import Link from "next/link"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { formatCategory, CATEGORY_COLORS } from "@/lib/checklists"
import { CheckSquare, TrendingUp, Award, Clock, ArrowRight } from "lucide-react"

function approvalRateColor(rate: number): string {
  if (rate >= 80) return "text-green-400"
  if (rate >= 50) return "text-amber-400"
  return "text-red-400"
}

function approvalRateBg(rate: number): string {
  if (rate >= 80) return "bg-green-400/10"
  if (rate >= 50) return "bg-amber-400/10"
  return "bg-red-400/10"
}

export default async function DashboardPage() {
  const session = await auth()

  let stats = { total: 0, completed: 0, approvalRate: 0, inProgress: 0 }
  let recentRuns: {
    id: string
    title: string
    category: string
    passedCount: number
    itemCount: number
    completedAt: string | null
    updatedAt: string
  }[] = []

  try {
    const runs = await prisma.userChecklist.findMany({
      where: { userId: session?.user?.id ?? "" },
      orderBy: { updatedAt: "desc" },
    })

    const totalItems = runs.reduce((acc, r) => acc + r.itemCount, 0)
    const passedItems = runs.reduce(
      (acc, r) =>
        acc + r.itemResults.filter((x) => x.state === "passed").length,
      0
    )

    stats = {
      total: runs.length,
      completed: runs.filter((r) => r.completedAt !== null).length,
      inProgress: runs.filter((r) => r.completedAt === null).length,
      approvalRate:
        totalItems > 0 ? Math.round((passedItems / totalItems) * 100) : 0,
    }

    recentRuns = runs.slice(0, 5).map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      passedCount: r.itemResults.filter((x) => x.state === "passed").length,
      itemCount: r.itemCount,
      completedAt: r.completedAt?.toISOString() ?? null,
      updatedAt: r.updatedAt.toISOString(),
    }))
  } catch {
    // dev or DB unavailable
  }

  const firstName = session?.user?.name?.split(" ")[0]

  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#e8f4fd]">Dashboard</h1>
        <p className="mt-1 text-sm text-[#7a9bbc]">
          Bem-vindo de volta{firstName ? `, ${firstName}` : ""}.
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          {
            label: "Checklists iniciados",
            value: stats.total,
            icon: CheckSquare,
            color: "text-[#00d4ff]",
            bg: "bg-[#00d4ff]/10",
          },
          {
            label: "Concluídos",
            value: stats.completed,
            icon: Award,
            color: "text-green-400",
            bg: "bg-green-400/10",
          },
          {
            label: "Em andamento",
            value: stats.inProgress,
            icon: Clock,
            color: "text-amber-400",
            bg: "bg-amber-400/10",
          },
          {
            label: "Taxa de aprovação",
            value: `${stats.approvalRate}%`,
            icon: TrendingUp,
            color: approvalRateColor(stats.approvalRate),
            bg: approvalRateBg(stats.approvalRate),
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="rounded-xl border border-[#1a2d45] bg-[#0c1524] p-5"
          >
            <div className={`mb-3 w-fit rounded-lg p-2 ${bg}`}>
              <Icon size={18} className={color} />
            </div>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="mt-1 text-xs text-[#3d5a73]">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium tracking-wider text-[#3d5a73] uppercase">
            Atividade recente
          </p>
          <Link
            href="/checklists"
            className="flex items-center gap-1 text-xs text-[#7a9bbc] transition-colors hover:text-[#00d4ff]"
          >
            Ver todos <ArrowRight size={12} />
          </Link>
        </div>

        {recentRuns.length === 0 ? (
          <div className="rounded-xl border border-[#1a2d45] bg-[#0c1524] p-8 text-center">
            <CheckSquare size={32} className="mx-auto mb-3 text-[#1a2d45]" />
            <p className="text-sm text-[#7a9bbc]">
              Nenhum checklist iniciado ainda.
            </p>
            <Link
              href="/checklists"
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-[#00d4ff] transition-colors hover:text-[#00d4ff]/80"
            >
              Explorar templates <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <ul className="space-y-2">
            {recentRuns.map((run) => {
              const percent =
                run.itemCount > 0
                  ? Math.round((run.passedCount / run.itemCount) * 100)
                  : 0
              const colors = CATEGORY_COLORS[run.category] ?? {
                badge: "bg-[#1a2d45] text-[#7a9bbc] border border-[#1a2d45]",
              }
              return (
                <li key={run.id}>
                  <Link
                    href={`/runs/${run.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-4 py-3 transition-colors hover:border-[#00d4ff]/30"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#e8f4fd]">
                        {run.title}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-semibold ${colors.badge}`}
                        >
                          {formatCategory(run.category)}
                        </span>
                        <span className="text-xs text-[#3d5a73]">
                          {new Date(run.updatedAt).toLocaleDateString("pt-BR")}
                        </span>
                        {run.completedAt && (
                          <span className="text-xs text-green-500">
                            Concluído
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-3">
                      <div className="text-right">
                        <p
                          className={`text-sm font-bold ${percent === 100 ? "text-green-500" : "text-[#7a9bbc]"}`}
                        >
                          {percent}%
                        </p>
                        <p className="text-xs text-[#3d5a73]">
                          {run.passedCount}/{run.itemCount}
                        </p>
                      </div>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
