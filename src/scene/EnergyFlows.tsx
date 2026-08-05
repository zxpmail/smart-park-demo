import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import type { Group, Mesh } from 'three'
import * as THREE from 'three'

type FlowDef = {
  id: string
  points: THREE.Vector3[]
  color: string
  speed: number
  particleCount: number
}

function samplePath(points: THREE.Vector3[], t: number): THREE.Vector3 {
  const clamped = ((t % 1) + 1) % 1
  const segCount = points.length - 1
  const scaled = clamped * segCount
  const i = Math.min(Math.floor(scaled), segCount - 1)
  const localT = scaled - i
  return points[i].clone().lerp(points[i + 1], localT)
}

function FlowParticles({
  points,
  color,
  speed,
  count,
}: {
  points: THREE.Vector3[]
  color: string
  speed: number
  count: number
}) {
  const groupRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    const g = groupRef.current
    if (!g) return
    const t = clock.getElapsedTime() * speed
    g.children.forEach((child, i) => {
      const mesh = child as Mesh
      const phase = (t + i / count) % 1
      const p = samplePath(points, phase)
      mesh.position.copy(p)
    })
  })

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.12, 10, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.9}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}

export function EnergyFlows() {
  const flows = useMemo<FlowDef[]>(
    () => [
      {
        // yellow = generation (PV → buildings)
        id: 'gen',
        points: [
          new THREE.Vector3(-10, 0.4, -6),
          new THREE.Vector3(-4, 0.5, -2),
          new THREE.Vector3(-2, 0.6, 0),
          new THREE.Vector3(0, 0.7, 0),
        ],
        color: '#facc15',
        speed: 0.18,
        particleCount: 5,
      },
      {
        // cyan = storage charge
        id: 'storage',
        points: [
          new THREE.Vector3(-8, 0.4, -5),
          new THREE.Vector3(0, 0.5, 2),
          new THREE.Vector3(6, 0.55, 4),
          new THREE.Vector3(8.5, 0.7, 5.2),
        ],
        color: '#22d3ee',
        speed: 0.14,
        particleCount: 4,
      },
      {
        // orange = discharge
        id: 'discharge',
        points: [
          new THREE.Vector3(8.7, 0.8, 5.5),
          new THREE.Vector3(5, 0.7, 3),
          new THREE.Vector3(2, 0.7, 1),
          new THREE.Vector3(-1.5, 0.8, 0),
        ],
        color: '#fb923c',
        speed: 0.2,
        particleCount: 4,
      },
    ],
    [],
  )

  return (
    <group>
      {flows.map((f) => (
        <group key={f.id}>
          <Line
            points={f.points}
            color={f.color}
            lineWidth={1.5}
            transparent
            opacity={0.35}
          />
          <FlowParticles
            points={f.points}
            color={f.color}
            speed={f.speed}
            count={f.particleCount}
          />
        </group>
      ))}
    </group>
  )
}
