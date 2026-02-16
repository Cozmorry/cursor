import { useState, useEffect, useRef } from 'react'

const LOG_LINES = [
  '> SYSTEM READY',
  '> Neural nodes: active',
  '> Connections: stable',
  '> Buffer: 0%',
  '> Neural Symphony v1.0',
  '> Awaiting input...',
]

interface TerminalOverlayProps {
  visible: boolean
  onClose?: () => void
}

const CHAR_DELAY_MS = 40
const LINE_DELAY_MS = 800

export function TerminalOverlay({ visible, onClose }: TerminalOverlayProps) {
  const [displayedLines, setDisplayedLines] = useState<string[]>([])
  const [currentLineIndex, setCurrentLineIndex] = useState(0)
  const [currentCharIndex, setCurrentCharIndex] = useState(0)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(0)
  const isTypingRef = useRef(false)

  useEffect(() => {
    if (!visible) {
      setDisplayedLines([])
      setCurrentLineIndex(0)
      setCurrentCharIndex(0)
      isTypingRef.current = false
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      return
    }
    isTypingRef.current = true
    const line = LOG_LINES[currentLineIndex % LOG_LINES.length]
    const isLineComplete = currentCharIndex >= line.length

    if (isLineComplete) {
      timeoutRef.current = setTimeout(() => {
        setDisplayedLines((prev) => [...prev, line].slice(-LOG_LINES.length))
        setCurrentLineIndex((i) => (i + 1) % LOG_LINES.length)
        setCurrentCharIndex(0)
      }, LINE_DELAY_MS)
    } else {
      timeoutRef.current = setTimeout(() => {
        setCurrentCharIndex((c) => c + 1)
      }, CHAR_DELAY_MS)
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [visible, currentLineIndex, currentCharIndex])

  if (!visible) return null

  const line = LOG_LINES[currentLineIndex % LOG_LINES.length]
  const currentLineText = line.slice(0, currentCharIndex)
  const cursor = currentCharIndex < line.length ? '▌' : ''

  return (
    <div
      className="glass"
      style={{
        position: 'fixed',
        bottom: 24,
        left: 24,
        right: 24,
        maxWidth: 420,
        maxHeight: 240,
        borderRadius: 8,
        padding: '12px 16px',
        zIndex: 20,
        fontFamily: 'ui-monospace, Consolas, "Courier New", monospace',
        fontSize: 13,
        color: 'var(--accent)',
        overflow: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ color: 'var(--text-muted)' }}>system log</span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal"
            style={{
              background: 'transparent',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '2px 8px',
              borderRadius: 4,
              fontSize: 12,
            }}
          >
            Close
          </button>
        )}
      </div>
      {displayedLines.map((text, i) => (
        <div key={i} style={{ marginBottom: 2 }}>
          {text}
        </div>
      ))}
      <div>
        {currentLineText}
        <span style={{ opacity: 0.9 }}>{cursor}</span>
      </div>
    </div>
  )
}
