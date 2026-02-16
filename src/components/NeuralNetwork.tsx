import { useRef, useEffect, useCallback } from 'react'

export interface NeuralConfig {
  connectionDistance?: number
  speed?: number
  nodeCount?: number
}

interface Node {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

interface Connection {
  a: number
  b: number
  dist: number
}

const DEFAULT_CONFIG: Required<NeuralConfig> = {
  connectionDistance: 180,
  speed: 1,
  nodeCount: 80,
}

function createNodes(count: number, width: number, height: number): Node[] {
  const nodes: Node[] = []
  for (let i = 0; i < count; i++) {
    nodes.push({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      radius: 2 + Math.random() * 2,
    })
  }
  return nodes
}

export function NeuralNetwork({
  connectionDistance = DEFAULT_CONFIG.connectionDistance,
  speed = DEFAULT_CONFIG.speed,
  nodeCount = DEFAULT_CONFIG.nodeCount,
}: NeuralConfig = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const nodesRef = useRef<Node[]>([])
  const mouseRef = useRef({ x: -1000, y: -1000 })
  const configRef = useRef({ connectionDistance, speed, nodeCount })
  configRef.current = { connectionDistance, speed, nodeCount }

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = window.devicePixelRatio ?? 1
    const rect = canvas.getBoundingClientRect()
    const w = Math.floor(rect.width)
    const h = Math.floor(rect.height)
    canvas.width = w * dpr
    canvas.height = h * dpr
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    const { nodeCount: n } = configRef.current
    nodesRef.current = createNodes(n, w, h)
  }, [])

  useEffect(() => {
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [handleResize])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || nodesRef.current.length === 0) return
    const rect = canvas.getBoundingClientRect()
    const w = Math.floor(rect.width) || 800
    const h = Math.floor(rect.height) || 600
    nodesRef.current = createNodes(configRef.current.nodeCount, w, h)
  }, [nodeCount])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId: number

    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      const nodes = nodesRef.current
      const { connectionDistance: maxDist, speed: spd } = configRef.current
      const mouse = mouseRef.current

      ctx.clearRect(0, 0, w, h)

      // Build connections by distance
      const connections: Connection[] = []
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x
          const dy = nodes[j].y - nodes[i].y
          const dist = Math.hypot(dx, dy)
          if (dist < maxDist) connections.push({ a: i, b: j, dist })
        }
      }

      // Draw connections (alpha by distance)
      ctx.lineWidth = 0.8
      for (const { a, b, dist } of connections) {
        const alpha = 1 - dist / maxDist
        ctx.strokeStyle = `rgba(0, 245, 255, ${alpha * 0.4})`
        ctx.beginPath()
        ctx.moveTo(nodes[a].x, nodes[a].y)
        ctx.lineTo(nodes[b].x, nodes[b].y)
        ctx.stroke()
      }

      // Mouse repulsion and soft attraction between nodes
      const mouseInfluence = 120
      const repelStrength = 80
      const attractStrength = 0.002

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const dxMouse = n.x - mouse.x
        const dyMouse = n.y - mouse.y
        const distMouse = Math.hypot(dxMouse, dyMouse) || 0.1
        if (distMouse < mouseInfluence) {
          const f = (repelStrength * (1 - distMouse / mouseInfluence)) / distMouse
          n.vx += (dxMouse / distMouse) * f * 0.05
          n.vy += (dyMouse / distMouse) * f * 0.05
        }
        // Light attraction toward center
        n.vx += (w / 2 - n.x) * attractStrength
        n.vy += (h / 2 - n.y) * attractStrength
      }

      // Update positions
      for (const n of nodes) {
        n.x += n.vx * spd
        n.y += n.vy * spd
        n.vx *= 0.98
        n.vy *= 0.98
        if (n.x < 0 || n.x > w) n.vx *= -0.5
        if (n.y < 0 || n.y > h) n.vy *= -0.5
        n.x = Math.max(0, Math.min(w, n.x))
        n.y = Math.max(0, Math.min(h, n.y))
      }

      // Draw nodes (glow + fill)
      for (const n of nodes) {
        const gradient = ctx.createRadialGradient(
          n.x, n.y, 0,
          n.x, n.y, n.radius * 4
        )
        gradient.addColorStop(0, 'rgba(0, 245, 255, 0.9)')
        gradient.addColorStop(0.4, 'rgba(0, 245, 255, 0.3)')
        gradient.addColorStop(1, 'rgba(0, 245, 255, 0)')
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.radius * 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#00f5ff'
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafId)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    }
    const onLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 }
    }
    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('mouseleave', onLeave)
    return () => {
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
      }}
      width={1}
      height={1}
      aria-hidden
    />
  )
}
