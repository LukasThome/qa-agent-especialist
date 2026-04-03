import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { formatCategory } from "@/lib/checklists"
import { User, Mail, Award, BarChart2 } from "lucide-react"
import { SignOutButton } from "@/components/sign-out-button"

function approvalRateColor(rate: number): string {
  if (rate >= 80) return "text-green-400"
  if (rate >= 50) return "text-amber-400"
  return "text-red-400"
}

export default async function PerfilPage() {
  const session = await auth()
  const user = session?.user

  let stats = { total: 0, completed: 0, passedItems: 0, totalItems: 0 }
  let recentRuns: {
    id: string
    title: string
    category: string
    passedCount: number
    itemCount: number
    completedAt: string | null
    createdAt: string
  }[] = []

  try {
    const runs = await prisma.userChecklist.findMany({
      where: { userId: user?.id ?? "" },
      orderBy: { updatedAt: "desc" },
    })

    stats = {
      total: runs.length,
      completed: runs.filter((r) => r.completedAt !== null).length,
      passedItems: runs.reduce(
        (acc, r) =>
          acc + r.itemResults.filter((x) => x.state === "passed").length,
        0
      ),
      totalItems: runs.reduce((acc, r) => acc + r.itemCount, 0),
    }

    recentRuns = runs.slice(0, 5).map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      passedCount: r.itemResults.filter((x) => x.state === "passed").length,
      itemCount: r.itemCount,
      completedAt: r.completedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
    }))
  } catch {
    // dev or DB unavailable — show empty stats
  }

  const plan = (user as { plan?: string })?.plan ?? "FREE"
  const approvalRate =
    stats.totalItems > 0
      ? Math.round((stats.passedItems / stats.totalItems) * 100)
      : 0

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-6">
      <h1 className="text-2xl font-bold text-[#e8f4fd]">Perfil</h1>

      {/* User card */}
      <div className="flex items-center gap-5 rounded-xl border border-[#1a2d45] bg-[#0c1524] p-6">
        {user?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name ?? "Avatar"}
            className="h-16 w-16 rounded-full ring-2 ring-[#1a2d45]"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#111e30] text-2xl font-bold text-[#e8f4fd]">
            {user?.name?.[0]?.toUpperCase() ?? <User size={24} />}
          </div>
        )}

        <div className="flex-1 space-y-1">
          <p className="text-lg font-semibold text-[#e8f4fd]">
            {user?.name ?? "Usuário"}
          </p>
          <div className="flex items-center gap-1.5 text-sm text-[#7a9bbc]">
            <Mail size={13} />
            {user?.email}
          </div>
          <span
            className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
              plan === "PREMIUM"
                ? "bg-[#7c3aed]/20 text-[#a78bfa]"
                : "bg-[#111e30] text-[#7a9bbc]"
            }`}
          >
            {plan}
          </span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          {
            label: "Checklists iniciados",
            value: stats.total,
            icon: BarChart2,
            color: "text-[#00d4ff]",
          },
          {
            label: "Concluídos",
            value: stats.completed,
            icon: Award,
            color: "text-green-400",
          },
          {
            label: "Itens aprovados",
            value: stats.passedItems,
            icon: BarChart2,
            color: "text-green-500",
          },
          {
            label: "Taxa de aprovação",
            value: `${approvalRate}%`,
            icon: BarChart2,
            color: approvalRateColor(approvalRate),
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl border border-[#1a2d45] bg-[#0c1524] p-4"
          >
            <Icon size={16} className={`mb-2 ${color}`} />
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="mt-0.5 text-xs text-[#3d5a73]">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent runs */}
      {recentRuns.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-wider text-[#3d5a73] uppercase">
            Atividade recente
          </p>
          <ul className="space-y-2">
            {recentRuns.map((run) => {
              const percent =
                run.itemCount > 0
                  ? Math.round((run.passedCount / run.itemCount) * 100)
                  : 0
              return (
                <li key={run.id}>
                  <a
                    href={`/runs/${run.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#1a2d45] bg-[#0c1524] px-4 py-3 transition-colors hover:border-[#00d4ff]/30"
                  >
                    <div>
                      <p className="text-sm text-[#e8f4fd]">{run.title}</p>
                      <p className="text-xs text-[#3d5a73]">
                        {formatCategory(run.category)} ·{" "}
                        {new Date(run.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-semibold ${percent === 100 ? "text-green-500" : "text-[#7a9bbc]"}`}
                    >
                      {percent}%
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* Sign out */}
      <SignOutButton />
    </div>
  )
}
