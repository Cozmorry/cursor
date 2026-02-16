interface InterfaceProps {
  terminalVisible: boolean
  onToggleTerminal: () => void
  speed: number
  onSpeedChange: (v: number) => void
  connectionDistance: number
  onConnectionDistanceChange: (v: number) => void
  nodeCount: number
  onNodeCountChange: (v: number) => void
}

export function Interface({
  terminalVisible,
  onToggleTerminal,
  speed,
  onSpeedChange,
  connectionDistance,
  onConnectionDistanceChange,
  nodeCount,
  onNodeCountChange,
}: InterfaceProps) {
  return (
    <div
      className="glass"
      style={{
        position: 'fixed',
        top: 24,
        right: 24,
        width: 220,
        borderRadius: 8,
        padding: 16,
        zIndex: 30,
      }}
    >
      <h3 style={{ margin: '0 0 12px', fontSize: 14, color: 'var(--accent)', fontWeight: 600 }}>
        Controls
      </h3>

      <label style={{ display: 'block', marginBottom: 12, fontSize: 12, color: 'var(--text-muted)' }}>
        Speed
        <input
          type="range"
          min={0.2}
          max={2}
          step={0.1}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          style={{ display: 'block', width: '100%', marginTop: 4, accentColor: 'var(--accent)' }}
        />
        <span style={{ fontSize: 11 }}>{speed.toFixed(1)}</span>
      </label>

      <label style={{ display: 'block', marginBottom: 12, fontSize: 12, color: 'var(--text-muted)' }}>
        Connection distance
        <input
          type="range"
          min={80}
          max={280}
          step={10}
          value={connectionDistance}
          onChange={(e) => onConnectionDistanceChange(Number(e.target.value))}
          style={{ display: 'block', width: '100%', marginTop: 4, accentColor: 'var(--accent)' }}
        />
        <span style={{ fontSize: 11 }}>{connectionDistance}</span>
      </label>

      <label style={{ display: 'block', marginBottom: 12, fontSize: 12, color: 'var(--text-muted)' }}>
        Node count
        <input
          type="range"
          min={20}
          max={150}
          step={10}
          value={nodeCount}
          onChange={(e) => onNodeCountChange(Number(e.target.value))}
          style={{ display: 'block', width: '100%', marginTop: 4, accentColor: 'var(--accent)' }}
        />
        <span style={{ fontSize: 11 }}>{nodeCount}</span>
      </label>

      <button
        type="button"
        onClick={onToggleTerminal}
        style={{
          width: '100%',
          padding: '8px 12px',
          marginTop: 4,
          background: terminalVisible ? 'var(--accent-dim)' : 'transparent',
          border: '1px solid var(--glass-border)',
          borderRadius: 6,
          color: 'var(--text)',
          cursor: 'pointer',
          fontSize: 12,
        }}
      >
        Terminal {terminalVisible ? 'On' : 'Off'}
      </button>
    </div>
  )
}
