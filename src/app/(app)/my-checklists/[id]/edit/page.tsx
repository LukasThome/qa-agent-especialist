import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { UserTemplateEditor } from "@/components/user-template-editor"
import { toUserTemplateDetailDto } from "@/lib/user-template-mapper"
import type { UserTemplateDetailDto } from "@/lib/checklists"

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditUserTemplatePage({ params }: Props) {
  const { id } = await params
  const session = await auth()

  const template = await prisma.userTemplate.findUnique({ where: { id } })

  if (!template || template.userId !== session?.user?.id) notFound()

  const dto: UserTemplateDetailDto = toUserTemplateDetailDto(template)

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
        <h1 className="text-2xl font-bold text-[#e8f4fd]">Editar Checklist</h1>
        <p className="mt-1 text-sm text-[#7a9bbc]">{dto.title}</p>
      </div>

      <UserTemplateEditor initial={dto} />
    </div>
  )
}
