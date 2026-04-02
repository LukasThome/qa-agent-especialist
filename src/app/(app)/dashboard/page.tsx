import { auth } from "@/lib/auth"

export default async function DashboardPage() {
  const session = await auth()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-[#e8f4fd]">Dashboard</h1>
      <p className="mt-1 text-sm text-[#7a9bbc]">
        Bem-vindo de volta, {session?.user?.name?.split(" ")[0]}.
      </p>
    </div>
  )
}
