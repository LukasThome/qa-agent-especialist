import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "QA Agent Specialist",
  description: "Your AI-powered QA specialist, grounded in expert literature.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  )
}
