import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { UserTemplateEditor } from "@/components/user-template-editor"

export default function NewUserTemplatePage() {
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
        <h1 className="text-2xl font-bold text-[#e8f4fd]">Novo Checklist</h1>
        <p className="mt-1 text-sm text-[#7a9bbc]">
          Crie um checklist personalizado do zero.
        </p>
      </div>

      <UserTemplateEditor />
    </div>
  )
}
