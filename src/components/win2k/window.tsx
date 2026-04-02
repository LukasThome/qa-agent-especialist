"use client"

import { useState, useRef, useCallback, type ReactNode } from "react"

interface Win2KWindowProps {
  id: string
  title: string
  icon?: ReactNode
  children: ReactNode
  defaultX?: number
  defaultY?: number
  defaultWidth?: number
  defaultHeight?: number
  isActive?: boolean
  onFocus?: () => void
  onMinimize?: () => void
  onClose?: () => void
}

export function Win2KWindow({
  id,
  title,
  icon,
  children,
  defaultX = 100,
  defaultY = 50,
  defaultWidth = 600,
  defaultHeight = 480,
  isActive = false,
  onFocus,
  onMinimize,
  onClose,
}: Win2KWindowProps) {
  const [pos, setPos] = useState({ x: defaultX, y: defaultY })
  const [size] = useState({ width: defaultWidth, height: defaultHeight })
  const dragging = useRef(false)
  const offset = useRef({ x: 0, y: 0 })

  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      dragging.current = true
      offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }
      onFocus?.()

      const onMove = (ev: MouseEvent) => {
        if (!dragging.current) return
        setPos({
          x: Math.max(0, ev.clientX - offset.current.x),
          y: Math.max(0, ev.clientY - offset.current.y),
        })
      }
      const onUp = () => {
        dragging.current = false
        window.removeEventListener("mousemove", onMove)
        window.removeEventListener("mouseup", onUp)
      }
      window.addEventListener("mousemove", onMove)
      window.addEventListener("mouseup", onUp)
    },
    [pos, onFocus]
  )

  return (
    <div
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        width: size.width,
        height: size.height,
        display: "flex",
        flexDirection: "column",
        zIndex: isActive ? 100 : 50,
      }}
      className="win-window"
      onMouseDown={onFocus}
    >
      {/* Title Bar */}
      <div
        className="win-titlebar"
        style={{
          background: isActive
            ? "linear-gradient(90deg, #0a246a 0%, #a6caf0 100%)"
            : "linear-gradient(90deg, #808080 0%, #c0c0c0 100%)",
          cursor: "move",
          flexShrink: 0,
        }}
        onMouseDown={onMouseDown}
      >
        {icon && <span style={{ display: "flex", alignItems: "center" }}>{icon}</span>}
        <span style={{ flex: 1, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
          {title}
        </span>
        <div style={{ display: "flex", gap: "2px" }}>
          <button
            className="win-titlebar-btn"
            title="Minimize"
            onClick={(e) => { e.stopPropagation(); onMinimize?.() }}
          >
            _
          </button>
          <button
            className="win-titlebar-btn"
            title="Maximize"
          >
            □
          </button>
          <button
            className="win-titlebar-btn"
            title="Close"
            style={{ fontWeight: "bold" }}
            onClick={(e) => { e.stopPropagation(); onClose?.() }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Window content */}
      <div
        className="win-window-inner"
        style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
      >
        {children}
      </div>
    </div>
  )
}
