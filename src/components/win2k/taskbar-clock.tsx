"use client"

import { useState, useEffect } from "react"

export function TaskbarClock() {
  const [time, setTime] = useState("")

  useEffect(() => {
    const update = () => {
      const now = new Date()
      const h = now.getHours().toString().padStart(2, "0")
      const m = now.getMinutes().toString().padStart(2, "0")
      setTime(`${h}:${m}`)
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div
      className="win-taskbar-clock"
      title={new Date().toLocaleDateString()}
    >
      {time}
    </div>
  )
}
