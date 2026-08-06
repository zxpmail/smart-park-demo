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
  radius: number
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
  radius,
}: {
  points: THREE.Vector3[]
  color: string
  speed: number
  count: number
  radius: number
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
          <sphereGeometry args={[radius, 12, 12]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.4}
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
        id: 'gen',
        points: [
          new THREE.Vector3(-12.5, 0.8, -7),
          new THREE.Vector3(-8, 1.0, -3),
          new THREE.Vector3(-4, 1.4, 0),
          new THREE.Vector3(0, 1.6, 0),
        ],
        color: '#facc15',
        speed: 0.16,
        particleCount: 8,
        radius: 0.1,
      },
      {
        id: 'storage',
        points: [
          new THREE.Vector3(-10, 0.7, -5),
          new THREE.Vector3(-2, 0.9, 2),
          new THREE.Vector3(6, 1.0, 5),
          new THREE.Vector3(11, 1.2, 7.2),
        ],
        color: '#22d3ee',
        speed: 0.13,
        particleCount: 7,
        radius: 0.09,
      },
      {
        id: 'discharge',
        points: [
          new THREE.Vector3(11.5, 1.3, 7.5),
          new THREE.Vector3(6, 1.2, 4),
          new THREE.Vector3(2, 1.4, 1),
          new THREE.Vector3(-2, 1.5, 0),
        ],
        color: '#fb923c',
        speed: 0.18,
        particleCount: 6,
        radius: 0.09,
      },
      {
        id: 'grid',
        points: [
          new THREE.Vector3(0, 2.4, -8.5),
          new THREE.Vector3(0, 1.8, -4),
          new THREE.Vector3(0, 1.5, 0),
          new THREE.Vector3(4, 1.4, 0),
        ],
        color: '#60a5fa',
        speed: 0.12,
        particleCount: 5,
        radius: 0.08,
      },
      {
        id: 'charge-pile',
        points: [
          new THREE.Vector3(11, 1.1, 7),
          new THREE.Vector3(12, 1.0, 2),
          new THREE.Vector3(12, 0.9, -4),
        ],
        color: '#4ade80',
        speed: 0.15,
        particleCount: 4,
        radius: 0.08,
      },
    ],
    [],
  )

  return (
    <group>
      {flows.map((f) => (
        <group key={f.id}>
          <Line points={f.points} color={f.color} lineWidth={2} transparent opacity={0.4} />
          <FlowParticles
            points={f.points}
            color={f.color}
            speed={f.speed}
            count={f.particleCount}
            radius={f.radius}
          />
        </group>
      ))}
    </group>
  )
}
