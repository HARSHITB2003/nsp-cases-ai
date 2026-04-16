import { useRef, useState, useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Responsive particle count hook.
 * Lives OUTSIDE the Canvas tree so useState is safe here (not inside R3F render loop).
 * Returns 150 on desktop (>= 768px) or 50 on mobile.
 */
function useParticleCount(): number {
  const [count, setCount] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 ? 150 : 50
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const handler = (e: MediaQueryListEvent) => setCount(e.matches ? 150 : 50)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return count
}

// ---------------------------------------------------------------------------
// Connection line threshold distance -- particles closer than this get a line
const THRESHOLD = 1.2

/**
 * Inner Particles component -- rendered inside the R3F Canvas.
 * Uses useRef (not useState) for all mutable data to avoid re-renders in the
 * animation loop. Only props-driven count triggers React reconciliation.
 */
function Particles({ count }: { count: number }) {
  // useRef for the Points mesh so we can mutate position attributes each frame
  const pointsRef = useRef<THREE.Points>(null!)
  // useRef for the LineSegments geometry so we can update draw range each frame
  const lineGeoRef = useRef<THREE.BufferGeometry>(null!)

  // Generate initial random positions and memoize per count change
  const initialPositions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 8      // x in [-4, 4]
      arr[i * 3 + 1] = (Math.random() - 0.5) * 6  // y in [-3, 3]
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8  // z in [-4, 4]
    }
    return arr
  }, [count])

  // Live positions buffer that gets mutated each frame
  const positions = useMemo(() => new Float32Array(initialPositions), [initialPositions])

  // Pre-allocate line buffer to max possible connections: count*(count-1)/2 segments,
  // each segment = 2 endpoints * 3 floats = 6 floats
  const maxLineFloats = useMemo(() => (count * (count - 1)) / 2 * 6, [count])
  const linePositions = useMemo(() => new Float32Array(maxLineFloats), [maxLineFloats])

  // Animation loop -- runs every frame at display refresh rate
  useFrame(({ clock }) => {
    const t = clock.elapsedTime

    // Sinusoidal drift: each particle oscillates around its initial position
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3] = initialPositions[i3] + Math.sin(t * 0.3 + i * 0.5) * 0.15
      positions[i3 + 1] = initialPositions[i3 + 1] + Math.cos(t * 0.2 + i * 0.3) * 0.1
      positions[i3 + 2] = initialPositions[i3 + 2] + Math.sin(t * 0.15 + i * 0.7) * 0.08
    }

    // Update point positions and flag for GPU upload
    const pointGeo = pointsRef.current?.geometry
    if (pointGeo) {
      const attr = pointGeo.getAttribute('position') as THREE.BufferAttribute
      attr.array.set(positions)
      attr.needsUpdate = true
    }

    // Connection lines: find pairs within THRESHOLD distance
    let lineIdx = 0
    for (let i = 0; i < count; i++) {
      const ix = positions[i * 3]
      const iy = positions[i * 3 + 1]
      const iz = positions[i * 3 + 2]
      for (let j = i + 1; j < count; j++) {
        const dx = ix - positions[j * 3]
        const dy = iy - positions[j * 3 + 1]
        const dz = iz - positions[j * 3 + 2]
        const distSq = dx * dx + dy * dy + dz * dz
        if (distSq < THRESHOLD * THRESHOLD) {
          linePositions[lineIdx++] = ix
          linePositions[lineIdx++] = iy
          linePositions[lineIdx++] = iz
          linePositions[lineIdx++] = positions[j * 3]
          linePositions[lineIdx++] = positions[j * 3 + 1]
          linePositions[lineIdx++] = positions[j * 3 + 2]
        }
      }
    }

    // Update line geometry buffer and restrict draw range to active connections
    const lineGeo = lineGeoRef.current
    if (lineGeo) {
      const lineAttr = lineGeo.getAttribute('position') as THREE.BufferAttribute
      lineAttr.array.set(linePositions)
      lineAttr.needsUpdate = true
      lineGeo.setDrawRange(0, lineIdx / 3) // each vertex = 3 floats
    }
  })

  return (
    <>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
            count={count}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.03}
          color="#00e5ff"
          transparent
          opacity={0.15}
          sizeAttenuation
        />
      </points>

      <lineSegments>
        <bufferGeometry ref={lineGeoRef}>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
            count={linePositions.length / 3}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00e5ff" transparent opacity={0.06} />
      </lineSegments>
    </>
  )
}

/**
 * ParticleBackground -- full-screen fixed canvas behind all page content.
 *
 * - `pointer-events: none` (inline style) is CRITICAL for mobile scroll --
 *   prevents the canvas from capturing touch events that should go to the DOM.
 * - `events={undefined}` disables R3F's internal raycasting event system,
 *   saving CPU cycles since we never need pointer interaction with particles.
 */
export function ParticleBackground() {
  const count = useParticleCount()

  return (
    <div className="fixed inset-0 -z-10" style={{ pointerEvents: 'none' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        events={undefined as any}
      >
        <Particles count={count} />
      </Canvas>
    </div>
  )
}
