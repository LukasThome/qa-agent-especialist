import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { UserTemplateEditor } from "@/components/user-template-editor"

interface Props {
  searchParams: Promise<{ from?: string }>
}

export default async function NewUserTemplatePage({ searchParams }: Props) {
  const { from } = await searchParams

  let prefill: React.ComponentProps<typeof UserTemplateEditor>["prefill"]

  if (from) {
    const source = await prisma.template.findUnique({ where: { id: from } })
    if (source) {
      prefill = {
        title: `${source.title} (cópia)`,
        description: source.description,
        category: source.category,
        items: source.items
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((i) => ({
            id: i.id,
            content: i.content,
            order: i.order,
            steps: i.steps,
          })),
      }
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <Link
        href="/my-checklists"
        className="inline-flex items-center gap-1.5 text-sm text-[#7a9bbc] transition-colors hover:text-[#e8f4fd]"
      >
        <ArrowLeft size={16} />
        Meus Checklists
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-[#e8f4fd]">
          {prefill ? "Criar a partir de template" : "Novo Checklist"}
        </h1>
        <p className="mt-1 text-sm text-[#7a9bbc]">
          {prefill
            ? `Baseado em: ${prefill.title.replace(" (cópia)", "")}`
            : "Crie um checklist personalizado do zero."}
        </p>
      </div>

      <UserTemplateEditor prefill={prefill} />
    </div>
  )
}
