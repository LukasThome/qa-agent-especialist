"use client"

import { useState, useEffect } from "react"
import { TaskbarClock } from "./taskbar-clock"
import { Win2KWindow } from "./window"
import { DesktopIcon } from "./desktop-icon"

export default function Win2KDesktop() {
  const [activeWindow, setActiveWindow] = useState<string | null>("main")
  const [minimized, setMinimized] = useState<Record<string, boolean>>({})
  const [welcomeOpen, setWelcomeOpen] = useState(true)
  const [infoOpen, setInfoOpen] = useState(false)
  const [startOpen, setStartOpen] = useState(false)

  const toggleMinimize = (id: string) => {
    setMinimized((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div
      className="relative overflow-hidden"
      style={{
        width: "100vw",
        height: "100vh",
        background: "#008080",
        fontFamily: "Tahoma, 'MS Sans Serif', Arial, sans-serif",
        fontSize: "11px",
        paddingBottom: "30px",
      }}
      onClick={() => setStartOpen(false)}
    >
      {/* ── Desktop Icons ── */}
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <DesktopIcon
          label="My Computer"
          icon={
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="3" y="4" width="26" height="18" rx="1" fill="#d4d0c8" stroke="#808080" strokeWidth="1" />
              <rect x="4" y="5" width="24" height="16" fill="#000080" />
              <rect x="12" y="22" width="8" height="3" fill="#d4d0c8" />
              <rect x="9" y="25" width="14" height="2" fill="#d4d0c8" stroke="#808080" strokeWidth="0.5" />
            </svg>
          }
          onDoubleClick={() => setInfoOpen(true)}
        />
        <DesktopIcon
          label="Recycle Bin"
          icon={
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect x="9" y="8" width="14" height="18" rx="1" fill="#d4d0c8" stroke="#808080" strokeWidth="1" />
              <rect x="7" y="7" width="18" height="2" rx="0.5" fill="#808080" />
              <rect x="13" y="5" width="6" height="2" rx="0.5" fill="#808080" />
              <line x1="13" y1="11" x2="13" y2="23" stroke="#808080" strokeWidth="1" />
              <line x1="16" y1="11" x2="16" y2="23" stroke="#808080" strokeWidth="1" />
              <line x1="19" y1="11" x2="19" y2="23" stroke="#808080" strokeWidth="1" />
            </svg>
          }
          onDoubleClick={() => {}}
        />
        <DesktopIcon
          label="Internet Explorer"
          icon={
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="12" fill="#1e90ff" />
              <ellipse cx="16" cy="16" rx="5" ry="12" fill="none" stroke="#87ceeb" strokeWidth="1.5" />
              <line x1="4" y1="16" x2="28" y2="16" stroke="#87ceeb" strokeWidth="1.5" />
              <line x1="6" y1="10" x2="26" y2="10" stroke="#87ceeb" strokeWidth="1" />
              <line x1="6" y1="22" x2="26" y2="22" stroke="#87ceeb" strokeWidth="1" />
              <rect x="20" y="4" width="8" height="8" rx="1" fill="#ffd700" />
              <text x="24" y="11" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#cc0000">e</text>
            </svg>
          }
          onDoubleClick={() => setWelcomeOpen(true)}
        />
      </div>

      {/* ── Main Window ── */}
      {!minimized["main"] && (
        <Win2KWindow
          id="main"
          title="QA Agent Specialist — Microsoft Internet Explorer"
          icon={
            <svg width="14" height="14" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="12" fill="#1e90ff" />
              <ellipse cx="16" cy="16" rx="5" ry="12" fill="none" stroke="#87ceeb" strokeWidth="2" />
              <line x1="4" y1="16" x2="28" y2="16" stroke="#87ceeb" strokeWidth="2" />
            </svg>
          }
          defaultX={80}
          defaultY={30}
          defaultWidth={680}
          defaultHeight={520}
          isActive={activeWindow === "main"}
          onFocus={() => setActiveWindow("main")}
          onMinimize={() => toggleMinimize("main")}
          onClose={() => setMinimized((p) => ({ ...p, main: true }))}
        >
          {/* Menu Bar */}
          <div className="win-menubar">
            {["File", "Edit", "View", "Favorites", "Tools", "Help"].map((item) => (
              <span key={item} className="win-menu-item">{item}</span>
            ))}
          </div>

          {/* Toolbar */}
          <div className="win-toolbar" style={{ borderBottom: "1px solid #808080" }}>
            <button className="win-toolbar-btn">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M10 3L5 8l5 5" stroke="#000" strokeWidth="1.5" fill="none" />
              </svg>
              Back
            </button>
            <button className="win-toolbar-btn" style={{ opacity: 0.4 }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 3l5 5-5 5" stroke="#000" strokeWidth="1.5" fill="none" />
              </svg>
              Forward
            </button>
            <button className="win-toolbar-btn">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="5" stroke="#cc0000" strokeWidth="1.5" fill="none" />
                <line x1="8" y1="3" x2="8" y2="13" stroke="#cc0000" strokeWidth="1.5" />
              </svg>
              Stop
            </button>
            <button className="win-toolbar-btn">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M13 8A5 5 0 1 1 8 3" stroke="#008000" strokeWidth="1.5" fill="none" />
                <path d="M8 1l3 3-3 3" stroke="#008000" strokeWidth="1.5" fill="none" />
              </svg>
              Refresh
            </button>
            <button className="win-toolbar-btn">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="4" width="12" height="9" fill="#d4d0c8" stroke="#808080" strokeWidth="1" />
                <rect x="2" y="2" width="5" height="3" fill="#808080" />
              </svg>
              Home
            </button>
            <div style={{ flex: 1, margin: "0 4px" }}>
              <div
                className="win-inset"
                style={{ padding: "2px 6px", fontSize: "11px", color: "#000080" }}
              >
                http://qa-agent-specialist.vercel.app/
              </div>
            </div>
            <button className="win-toolbar-btn">Go</button>
          </div>

          {/* Page Content */}
          <div
            className="win-inset"
            style={{
              flex: 1,
              overflow: "auto",
              background: "#ffffff",
              padding: "16px 20px",
            }}
          >
            {/* Banner */}
            <table width="100%" cellPadding={0} cellSpacing={0} style={{ marginBottom: "12px" }}>
              <tbody>
                <tr>
                  <td
                    style={{
                      background: "linear-gradient(90deg, #0a246a, #3a6fc8)",
                      padding: "8px 16px",
                    }}
                  >
                    <span style={{ color: "#ffffff", fontWeight: "bold", fontSize: "18px", fontFamily: "Tahoma" }}>
                      QA Agent Specialist
                    </span>
                    <span style={{ color: "#a6caf0", fontSize: "11px", marginLeft: "12px" }}>
                      Powered by AI · Version 1.0
                    </span>
                  </td>
                  <td
                    align="right"
                    style={{
                      background: "linear-gradient(90deg, #3a6fc8, #0a246a)",
                      padding: "8px 16px",
                    }}
                  >
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <circle cx="16" cy="16" r="12" fill="#1e90ff" opacity="0.8" />
                      <ellipse cx="16" cy="16" rx="5" ry="12" fill="none" stroke="#ffffff" strokeWidth="1.5" />
                      <line x1="4" y1="16" x2="28" y2="16" stroke="#ffffff" strokeWidth="1.5" />
                    </svg>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Welcome dialog callout */}
            {welcomeOpen && (
              <div
                style={{
                  background: "#ffffcc",
                  border: "1px solid #808080",
                  borderLeft: "4px solid #ffd700",
                  padding: "8px 12px",
                  marginBottom: "12px",
                  fontSize: "11px",
                }}
              >
                <strong>Welcome to QA Agent Specialist!</strong> Your AI-powered QA expert, grounded in expert literature.
                {" "}
                <button
                  onClick={() => setWelcomeOpen(false)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#0000ee",
                    textDecoration: "underline",
                    cursor: "pointer",
                    fontSize: "11px",
                    padding: 0,
                  }}
                >
                  Close
                </button>
              </div>
            )}

            {/* Main content table layout */}
            <table width="100%" cellPadding={0} cellSpacing={0}>
              <tbody>
                <tr valign="top">
                  {/* Sidebar */}
                  <td width="180" style={{ paddingRight: "12px" }}>
                    <div className="win-window" style={{ marginBottom: "8px" }}>
                      <div
                        style={{
                          background: "linear-gradient(90deg, #0a246a, #3a6fc8)",
                          color: "#ffffff",
                          padding: "3px 6px",
                          fontSize: "11px",
                          fontWeight: "bold",
                        }}
                      >
                        Navigation
                      </div>
                      <div style={{ padding: "4px" }}>
                        {[
                          { icon: "🏠", label: "Home" },
                          { icon: "🤖", label: "AI Agent" },
                          { icon: "📋", label: "Test Cases" },
                          { icon: "📊", label: "Reports" },
                          { icon: "⚙️", label: "Settings" },
                          { icon: "❓", label: "Help" },
                        ].map((item) => (
                          <div
                            key={item.label}
                            style={{
                              padding: "3px 6px",
                              cursor: "default",
                              fontSize: "11px",
                              borderBottom: "1px solid #d4d0c8",
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "#0a246a"
                              e.currentTarget.style.color = "#ffffff"
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "transparent"
                              e.currentTarget.style.color = "#000000"
                            }}
                          >
                            <span style={{ fontSize: "13px" }}>{item.icon}</span>
                            {item.label}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* System Info box */}
                    <div className="win-window">
                      <div
                        style={{
                          background: "linear-gradient(90deg, #0a246a, #3a6fc8)",
                          color: "#ffffff",
                          padding: "3px 6px",
                          fontSize: "11px",
                          fontWeight: "bold",
                        }}
                      >
                        System Info
                      </div>
                      <div style={{ padding: "6px", fontSize: "10px", lineHeight: "1.6" }}>
                        <div><strong>OS:</strong> QA-OS 2000</div>
                        <div><strong>AI:</strong> Active</div>
                        <div><strong>Tests:</strong> 0 pending</div>
                        <div><strong>Memory:</strong> 64 MB free</div>
                        <div style={{ marginTop: "4px" }}>
                          <div style={{ marginBottom: "2px" }}>CPU Usage:</div>
                          <div className="win-progress-track">
                            <div className="win-progress-fill" style={{ width: "35%" }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Main Panel */}
                  <td>
                    {/* Getting Started section */}
                    <div className="win-groupbox" style={{ marginBottom: "10px" }}>
                      <div
                        style={{
                          position: "absolute",
                          top: "-8px",
                          left: "8px",
                          background: "#ffffff",
                          padding: "0 4px",
                          fontSize: "11px",
                          fontWeight: "bold",
                        }}
                      >
                        Getting Started
                      </div>
                      <p style={{ marginTop: "4px", marginBottom: "8px", fontSize: "11px", lineHeight: "1.6" }}>
                        Welcome to <strong>QA Agent Specialist</strong> — your AI-powered quality assurance expert.
                        Edit <code style={{ fontFamily: "Lucida Console, monospace", background: "#d4d0c8", padding: "0 2px" }}>page.tsx</code> to get started,
                        or explore the resources below.
                      </p>

                      {/* Action Buttons */}
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <a
                          href="https://vercel.com/new"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ textDecoration: "none" }}
                        >
                          <button className="win-btn" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                              <path d="M8 1L15 14H1L8 1Z" fill="#000" />
                            </svg>
                            Deploy Now
                          </button>
                        </a>
                        <a
                          href="https://nextjs.org/docs"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ textDecoration: "none" }}
                        >
                          <button className="win-btn">Documentation</button>
                        </a>
                        <a
                          href="https://vercel.com/templates"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ textDecoration: "none" }}
                        >
                          <button className="win-btn">Templates</button>
                        </a>
                        <a
                          href="https://nextjs.org/learn"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ textDecoration: "none" }}
                        >
                          <button className="win-btn">Learn</button>
                        </a>
                      </div>
                    </div>

                    {/* Feature cards table */}
                    <table width="100%" cellPadding={4} cellSpacing={4}>
                      <tbody>
                        <tr>
                          {[
                            {
                              title: "AI-Powered Testing",
                              icon: "🤖",
                              desc: "Automated QA workflows driven by large language models and expert literature.",
                            },
                            {
                              title: "Test Case Generation",
                              icon: "📋",
                              desc: "Auto-generate comprehensive test suites from requirements and specifications.",
                            },
                          ].map((card) => (
                            <td key={card.title} width="50%" valign="top">
                              <div className="win-window" style={{ height: "100%" }}>
                                <div
                                  style={{
                                    background: "linear-gradient(90deg, #0a246a, #3a6fc8)",
                                    color: "#ffffff",
                                    padding: "3px 6px",
                                    fontSize: "11px",
                                    fontWeight: "bold",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "4px",
                                  }}
                                >
                                  <span>{card.icon}</span> {card.title}
                                </div>
                                <div style={{ padding: "8px", fontSize: "11px", lineHeight: "1.6", background: "#ffffff" }}>
                                  {card.desc}
                                </div>
                              </div>
                            </td>
                          ))}
                        </tr>
                        <tr>
                          {[
                            {
                              title: "Bug Reports",
                              icon: "🐛",
                              desc: "Intelligent bug tracking with severity classification and root cause analysis.",
                            },
                            {
                              title: "Performance Metrics",
                              icon: "📊",
                              desc: "Real-time dashboards with test coverage, pass rates, and trend analysis.",
                            },
                          ].map((card) => (
                            <td key={card.title} width="50%" valign="top">
                              <div className="win-window" style={{ height: "100%" }}>
                                <div
                                  style={{
                                    background: "linear-gradient(90deg, #0a246a, #3a6fc8)",
                                    color: "#ffffff",
                                    padding: "3px 6px",
                                    fontSize: "11px",
                                    fontWeight: "bold",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "4px",
                                  }}
                                >
                                  <span>{card.icon}</span> {card.title}
                                </div>
                                <div style={{ padding: "8px", fontSize: "11px", lineHeight: "1.6", background: "#ffffff" }}>
                                  {card.desc}
                                </div>
                              </div>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>

                    {/* Footer links */}
                    <div style={{ marginTop: "8px", fontSize: "10px", color: "#808080", textAlign: "center" }}>
                      <hr className="win-separator" />
                      <span>QA Agent Specialist v1.0 · </span>
                      <a href="https://nextjs.org" style={{ fontSize: "10px" }}>Next.js</a>
                      {" · "}
                      <a href="https://vercel.com" style={{ fontSize: "10px" }}>Vercel</a>
                      {" · "}
                      <span>© 2000 QA Corp. All Rights Reserved.</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Status Bar */}
          <div className="win-statusbar">
            <div className="win-status-panel" style={{ flex: 1 }}>Done</div>
            <div className="win-status-panel">Local intranet</div>
          </div>
        </Win2KWindow>
      )}

      {/* ── Info Window ── */}
      {infoOpen && !minimized["info"] && (
        <Win2KWindow
          id="info"
          title="System Properties"
          icon={
            <svg width="14" height="14" viewBox="0 0 32 32" fill="none">
              <rect x="3" y="4" width="26" height="18" rx="1" fill="#d4d0c8" stroke="#808080" strokeWidth="1" />
              <rect x="4" y="5" width="24" height="16" fill="#000080" />
            </svg>
          }
          defaultX={220}
          defaultY={80}
          defaultWidth={360}
          defaultHeight={280}
          isActive={activeWindow === "info"}
          onFocus={() => setActiveWindow("info")}
          onMinimize={() => toggleMinimize("info")}
          onClose={() => setInfoOpen(false)}
        >
          <div style={{ padding: "12px", background: "#d4d0c8", flex: 1 }}>
            <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
              <svg width="48" height="48" viewBox="0 0 32 32" fill="none">
                <rect x="3" y="4" width="26" height="18" rx="1" fill="#d4d0c8" stroke="#808080" strokeWidth="1" />
                <rect x="4" y="5" width="24" height="16" fill="#000080" />
                <rect x="12" y="22" width="8" height="3" fill="#d4d0c8" />
                <rect x="9" y="25" width="14" height="2" fill="#d4d0c8" stroke="#808080" strokeWidth="0.5" />
              </svg>
              <div>
                <div style={{ fontWeight: "bold", fontSize: "13px", marginBottom: "4px" }}>QA-OS 2000</div>
                <div style={{ fontSize: "11px", color: "#404040" }}>Version 5.00.2195</div>
                <div style={{ fontSize: "11px", color: "#404040" }}>Service Pack 4</div>
              </div>
            </div>
            <hr className="win-separator" />
            <table style={{ fontSize: "11px", width: "100%", marginTop: "8px" }}>
              <tbody>
                {[
                  ["Computer:", "QA-WORKSTATION-01"],
                  ["Processor:", "AI Core™ @ 3.00 GHz"],
                  ["Memory:", "512 MB RAM"],
                  ["Framework:", "Next.js 16"],
                  ["Language:", "TypeScript 5"],
                ].map(([label, value]) => (
                  <tr key={label}>
                    <td style={{ fontWeight: "bold", paddingRight: "12px", paddingBottom: "4px" }}>{label}</td>
                    <td style={{ paddingBottom: "4px" }}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: "12px", display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button className="win-btn" onClick={() => setInfoOpen(false)}>OK</button>
              <button className="win-btn" onClick={() => setInfoOpen(false)}>Cancel</button>
            </div>
          </div>
        </Win2KWindow>
      )}

      {/* ── Taskbar ── */}
      <div className="win-taskbar" onClick={(e) => e.stopPropagation()}>
        <button
          className="win-start-btn"
          onClick={() => setStartOpen((p) => !p)}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="2" width="10" height="10" fill="#ff0000" />
            <rect x="13" y="2" width="10" height="10" fill="#00aa00" />
            <rect x="2" y="13" width="10" height="10" fill="#0000ff" />
            <rect x="13" y="13" width="10" height="10" fill="#ffaa00" />
          </svg>
          Start
        </button>

        <div style={{ width: "1px", height: "20px", background: "#808080", margin: "0 2px" }} />

        {/* Taskbar buttons for open windows */}
        <button
          className="win-btn"
          style={{ fontSize: "11px", minWidth: "160px", textAlign: "left", padding: "2px 6px" }}
          onClick={() => {
            setMinimized((p) => ({ ...p, main: false }))
            setActiveWindow("main")
          }}
        >
          <span style={{ marginRight: "4px" }}>🌐</span>
          QA Agent Specialist — IE
        </button>

        {infoOpen && (
          <button
            className="win-btn"
            style={{ fontSize: "11px", minWidth: "120px", textAlign: "left", padding: "2px 6px" }}
            onClick={() => {
              setMinimized((p) => ({ ...p, info: false }))
              setActiveWindow("info")
            }}
          >
            <span style={{ marginRight: "4px" }}>🖥️</span>
            System Properties
          </button>
        )}

        <TaskbarClock />
      </div>

      {/* Start Menu */}
      {startOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "30px",
            left: "0",
            width: "180px",
            background: "#d4d0c8",
            borderTop: "2px solid #ffffff",
            borderLeft: "2px solid #ffffff",
            borderRight: "2px solid #404040",
            borderBottom: "2px solid #404040",
            zIndex: 10000,
            boxShadow: "2px 2px 4px rgba(0,0,0,0.3)",
          }}
        >
          {/* Start menu header */}
          <div
            style={{
              background: "linear-gradient(180deg, #0a246a, #3a6fc8)",
              color: "#ffffff",
              padding: "8px 12px",
              writingMode: "vertical-lr",
              transform: "rotate(180deg)",
              fontWeight: "bold",
              fontSize: "14px",
              height: "180px",
              letterSpacing: "2px",
              position: "absolute",
              left: "0",
              top: "0",
              bottom: "0",
              width: "24px",
            }}
          >
            QA-OS 2000
          </div>
          <div style={{ paddingLeft: "28px" }}>
            {[
              { icon: "🌐", label: "Internet Explorer" },
              { icon: "📧", label: "Outlook Express" },
              { icon: "📝", label: "Notepad" },
              { icon: "🎨", label: "Paint" },
              { icon: "🔧", label: "Control Panel" },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  padding: "6px 10px",
                  fontSize: "11px",
                  cursor: "default",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  borderBottom: "1px solid #d4d0c8",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#0a246a"
                  e.currentTarget.style.color = "#ffffff"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent"
                  e.currentTarget.style.color = "#000000"
                }}
              >
                <span style={{ fontSize: "13px" }}>{item.icon}</span>
                {item.label}
              </div>
            ))}
            <hr className="win-separator" />
            <div
              style={{
                padding: "6px 10px",
                fontSize: "11px",
                cursor: "default",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: "bold",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#0a246a"
                e.currentTarget.style.color = "#ffffff"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent"
                e.currentTarget.style.color = "#000000"
              }}
            >
              <span style={{ fontSize: "13px" }}>⏻</span>
              Shut Down...
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
