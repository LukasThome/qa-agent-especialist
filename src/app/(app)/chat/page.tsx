import { Bot } from "lucide-react"

export default function ChatPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00d4ff]/20 to-[#7c3aed]/20">
        <Bot size={32} className="text-[#7a9bbc]" />
      </div>
      <div>
        <h1 className="text-xl font-semibold text-[#e8f4fd]">Agente IA</h1>
        <p className="mt-1 text-sm text-[#3d5a73]">Em breve</p>
      </div>
    </div>
  )
}
