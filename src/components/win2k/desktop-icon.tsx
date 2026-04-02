"use client"

import type { ReactNode } from "react"

interface DesktopIconProps {
  label: string
  icon: ReactNode
  onDoubleClick?: () => void
}

export function DesktopIcon({ label, icon, onDoubleClick }: DesktopIconProps) {
  return (
    <div className="win-icon" onDoubleClick={onDoubleClick}>
      {icon}
      <span className="win-icon-label">{label}</span>
    </div>
  )
}
