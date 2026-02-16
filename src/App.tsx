import { useState } from 'react'
import { NeuralNetwork } from './components/NeuralNetwork'
import { TerminalOverlay } from './components/TerminalOverlay'
import { Interface } from './components/Interface'

function App() {
  const [terminalVisible, setTerminalVisible] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [connectionDistance, setConnectionDistance] = useState(180)
  const [nodeCount, setNodeCount] = useState(80)

  return (
    <div id="app-root" style={{ position: 'relative', width: '100%', height: '100%' }}>
      <NeuralNetwork
        speed={speed}
        connectionDistance={connectionDistance}
        nodeCount={nodeCount}
      />
      <TerminalOverlay
        visible={terminalVisible}
        onClose={() => setTerminalVisible(false)}
      />
      <Interface
        terminalVisible={terminalVisible}
        onToggleTerminal={() => setTerminalVisible((v) => !v)}
        speed={speed}
        onSpeedChange={setSpeed}
        connectionDistance={connectionDistance}
        onConnectionDistanceChange={setConnectionDistance}
        nodeCount={nodeCount}
        onNodeCountChange={setNodeCount}
      />
    </div>
  )
}

export default App
