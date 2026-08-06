import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Outlines } from '@react-three/drei'
import type { Group, Mesh } from 'three'
import * as THREE from 'three'
import type { BuildingHotspot } from '../mock/shared'
import type { ParkMode } from './types'

type Props = {
  mode: ParkMode
  buildings: BuildingHotspot[]
}

/** Fixed twin slots matching reference: 3 parallel warehouses */
export const WAREHOUSE_SLOTS: [number, number, number][] = [
  [-5.2, 0, -1.2],
  [0.2, 0, 0.4],
  [5.6, 0, 2.0],
]

const STATUS_GLOW: Record<BuildingHotspot['status'], string> = {
  normal: '#3dff9a',
  warn: '#ffb020',
  danger: '#ff4d4f',
}

const MODE_BODY: Record<ParkMode, string> = {
  status: '#1a3a5c',
  energy: '#163d5c',
  load: '#1b3550',
  carbon: '#14263d',
}

function TwinWarehouse({
  position,
  status,
  mode,
  scale = 1,
}: {
  position: [number, number, number]
  status: BuildingHotspot['status']
  mode: ParkMode
  scale?: number
}) {
  const W = 4.6 * scale
  const H = 2.35 * scale
  const D = 7.2 * scale
  const glow = STATUS_GLOW[status]
  const body = MODE_BODY[mode]
  const pulseGroup = useRef<Group>(null)
  const ringRefs = useRef<(Mesh | null)[]>([])

  useFrame(({ clock }) => {
    if (status !== 'danger' && status !== 'warn') return
    const t = clock.getElapsedTime()
    ringRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const phase = (t * 0.55 + i * 0.33) % 1
      const s = 0.55 + phase * 1.35
      mesh.scale.set(s, s, s)
      const mat = mesh.material as THREE.MeshBasicMaterial
      mat.opacity = Math.max(0, 0.55 * (1 - phase))
    })
  })

  const ribs = useMemo(() => {
    const xs: number[] = []
    const count = 9
    for (let i = 0; i < count; i++) {
      xs.push(-W / 2 + 0.35 + (i * (W - 0.7)) / (count - 1))
    }
    return xs
  }, [W])

  return (
    <group position={position}>
      {/* Base apron */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[W + 0.8, 0.08, D + 0.8]} />
        <meshStandardMaterial color="#0a1524" metalness={0.2} roughness={0.9} />
      </mesh>

      {/* Main volume */}
      <mesh position={[0, H / 2 + 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial
          color={body}
          emissive={glow}
          emissiveIntensity={status === 'danger' ? 0.55 : status === 'warn' ? 0.35 : 0.18}
          metalness={0.55}
          roughness={0.38}
        />
        <Outlines thickness={2.2} color={glow} screenspace toneMapped={false} />
      </mesh>

      {/* Roof plate */}
      <mesh position={[0, H + 0.14, 0]} castShadow>
        <boxGeometry args={[W + 0.12, 0.12, D + 0.12]} />
        <meshStandardMaterial
          color="#0c1a2e"
          emissive={glow}
          emissiveIntensity={0.12}
          metalness={0.65}
          roughness={0.28}
        />
      </mesh>

      {/* Vertical cladding ribs (long side) */}
      {ribs.map((x, i) => (
        <mesh key={`rib-l-${i}`} position={[x, H / 2 + 0.08, D / 2 + 0.02]}>
          <boxGeometry args={[0.06, H * 0.92, 0.04]} />
          <meshStandardMaterial color="#2a5f86" emissive="#1a9bb8" emissiveIntensity={0.25} metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
      {ribs.map((x, i) => (
        <mesh key={`rib-r-${i}`} position={[x, H / 2 + 0.08, -D / 2 - 0.02]}>
          <boxGeometry args={[0.06, H * 0.92, 0.04]} />
          <meshStandardMaterial color="#2a5f86" emissive="#1a9bb8" emissiveIntensity={0.2} metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* End wall loading doors */}
      <mesh position={[0, 0.85 * scale, D / 2 + 0.05]}>
        <boxGeometry args={[W * 0.42, 1.4 * scale, 0.08]} />
        <meshStandardMaterial color="#071018" metalness={0.4} roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.55 * scale, D / 2 + 0.08]}>
        <boxGeometry args={[W * 0.38, 0.06, 0.06]} />
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.8} toneMapped={false} />
      </mesh>

      {/* Roof skylight strips */}
      {[-1.6, 0, 1.6].map((z, i) => (
        <mesh key={`sky-${i}`} position={[0, H + 0.22, z * scale]}>
          <boxGeometry args={[W * 0.55, 0.04, 0.55 * scale]} />
          <meshStandardMaterial
            color="#082f49"
            emissive="#22d3ee"
            emissiveIntensity={0.45}
            transparent
            opacity={0.75}
          />
        </mesh>
      ))}

      {/* Status glow wash on roof */}
      <mesh position={[0, H + 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W * 0.92, D * 0.92]} />
        <meshBasicMaterial color={glow} transparent opacity={status === 'danger' ? 0.22 : 0.08} toneMapped={false} />
      </mesh>

      {/* Abnormal pulse rings (reference: red ripples on roof) */}
      {(status === 'danger' || status === 'warn') && (
        <group ref={pulseGroup} position={[0, H + 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              ref={(el) => {
                ringRefs.current[i] = el
              }}
            >
              <ringGeometry args={[0.9, 1.05, 64]} />
              <meshBasicMaterial
                color={status === 'danger' ? '#ff4d4f' : '#ffb020'}
                transparent
                opacity={0.5}
                toneMapped={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

function PvField({ position }: { position: [number, number, number] }) {
  const rows = 6
  const cols = 10
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[cols * 1.35 + 1.5, rows * 1.15 + 1.2]} />
        <meshStandardMaterial color="#07111f" metalness={0.15} roughness={0.95} />
      </mesh>
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const x = -((cols - 1) * 1.35) / 2 + c * 1.35
          const z = -((rows - 1) * 1.15) / 2 + r * 1.15
          return (
            <group key={`${r}-${c}`} position={[x, 0.42, z]} rotation={[-0.62, 0.08, 0]}>
              <mesh position={[0, -0.28, 0.15]}>
                <boxGeometry args={[0.05, 0.55, 0.05]} />
                <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[1.15, 0.035, 0.78]} />
                <meshStandardMaterial color="#061525" metalness={0.85} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[1.05, 0.01, 0.68]} />
                <meshStandardMaterial
                  color="#0a4a6e"
                  emissive="#00e5ff"
                  emissiveIntensity={0.55}
                  transparent
                  opacity={0.65}
                  toneMapped={false}
                />
              </mesh>
              <mesh>
                <boxGeometry args={[1.18, 0.02, 0.82]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
                <Outlines thickness={0.8} color="#22d3ee" screenspace toneMapped={false} />
              </mesh>
            </group>
          )
        }),
      )}
    </group>
  )
}

function EssCluster({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {Array.from({ length: 6 }, (_, i) => {
        const x = (i % 3) * 1.9
        const z = Math.floor(i / 3) * 1.6
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.75, 0]} castShadow>
              <boxGeometry args={[1.55, 1.5, 0.95]} />
              <meshStandardMaterial color="#0f3d3a" emissive="#14b8a6" emissiveIntensity={0.28} metalness={0.55} roughness={0.35} />
              <Outlines thickness={1.2} color="#2dd4bf" screenspace toneMapped={false} />
            </mesh>
            <mesh position={[0, 1.42, 0.48]}>
              <boxGeometry args={[1.2, 0.05, 0.04]} />
              <meshStandardMaterial color="#5eead4" emissive="#2dd4bf" emissiveIntensity={1.1} toneMapped={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function SubstationCluster({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <boxGeometry args={[2.2, 1.4, 1.5]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
        <Outlines thickness={1.2} color="#fbbf24" screenspace toneMapped={false} />
      </mesh>
      {[-0.45, 0, 0.45].map((x, i) => (
        <mesh key={i} position={[x, 1.85, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.9, 8]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.55} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[1.8, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.7, 2.2, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  )
}

function GroundPlate() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[28, 64]} />
        <meshStandardMaterial color="#050d1a" metalness={0.12} roughness={0.96} />
      </mesh>
      {/* Soft tech disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[16, 22, 64]} />
        <meshBasicMaterial color="#0e7490" transparent opacity={0.07} />
      </mesh>
      {/* Faint radial spokes */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, a]} position={[0, 0.012, 0]}>
            <planeGeometry args={[0.04, 20]} />
            <meshBasicMaterial color="#155e75" transparent opacity={0.12} />
          </mesh>
        )
      })}
      {/* Road ribbon under warehouses */}
      <mesh rotation={[-Math.PI / 2, 0.12, 0]} position={[0.4, 0.02, 4.2]} receiveShadow>
        <planeGeometry args={[22, 2.4]} />
        <meshStandardMaterial color="#0b1220" metalness={0.1} roughness={0.95} />
      </mesh>
    </group>
  )
}

function GroundFlowPath({
  points,
  color,
  speed = 0.2,
  count = 10,
}: {
  points: THREE.Vector3[]
  color: string
  speed?: number
  count?: number
}) {
  const group = useRef<Group>(null)
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points), [points])
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.06, 8, false), [curve])

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t0 = clock.getElapsedTime() * speed
    g.children.forEach((child, i) => {
      const u = (t0 + i / count) % 1
      const p = curve.getPointAt(u)
      child.position.copy(p)
      child.position.y += 0.08
    })
  })

  return (
    <group>
      <mesh geometry={tube}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.85}
          transparent
          opacity={0.45}
          toneMapped={false}
        />
      </mesh>
      {/* Outer glow tube */}
      <mesh geometry={tube} scale={[1, 1, 1]}>
        <meshBasicMaterial color={color} transparent opacity={0.12} toneMapped={false} />
      </mesh>
      <group ref={group}>
        {Array.from({ length: count }, (_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color="#fff" emissive={color} emissiveIntensity={2} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function SceneFlows({ mode }: { mode: ParkMode }) {
  const paths = useMemo(() => {
    const base = [
      {
        color: '#facc15',
        points: [
          new THREE.Vector3(-11, 0.15, -8),
          new THREE.Vector3(-7, 0.15, -4),
          new THREE.Vector3(-5, 0.15, -1),
          new THREE.Vector3(-2, 0.2, 0.2),
        ],
      },
      {
        color: '#22d3ee',
        points: [
          new THREE.Vector3(-5.2, 0.15, 2.5),
          new THREE.Vector3(-1, 0.15, 3.5),
          new THREE.Vector3(3, 0.15, 4.2),
          new THREE.Vector3(8, 0.2, 5.5),
        ],
      },
      {
        color: '#60a5fa',
        points: [
          new THREE.Vector3(5.6, 0.15, 4),
          new THREE.Vector3(3, 0.15, 1.5),
          new THREE.Vector3(0.2, 0.2, 0.4),
          new THREE.Vector3(-3, 0.15, -1),
        ],
      },
      {
        color: mode === 'carbon' ? '#ff4d4f' : '#fb923c',
        points: [
          new THREE.Vector3(-5.2, 0.18, -1.2),
          new THREE.Vector3(-2, 0.18, 1),
          new THREE.Vector3(0.2, 0.18, 2.5),
          new THREE.Vector3(5.6, 0.2, 3.5),
        ],
      },
    ]
    return base
  }, [mode])

  return (
    <group>
      {paths.map((p, i) => (
        <GroundFlowPath key={i} points={p.points} color={p.color} speed={0.14 + i * 0.02} count={8} />
      ))}
    </group>
  )
}

export function ParkModel({ mode, buildings }: Props) {
  const slots = buildings.slice(0, 3).map((b, i) => ({
    building: b,
    pos: WAREHOUSE_SLOTS[i] ?? WAREHOUSE_SLOTS[0],
  }))

  const showBigPv = mode === 'energy' || mode === 'load'
  const carbonTint = mode === 'carbon'

  return (
    <group>
      <GroundPlate />

      {/* Three parallel twin warehouses — core of overview / carbon reference */}
      {slots.map(({ building, pos }, i) => (
        <TwinWarehouse
          key={building.id}
          position={pos}
          status={
            carbonTint
              ? i === 0
                ? 'danger'
                : i === 1
                  ? 'warn'
                  : 'normal'
              : building.status
          }
          mode={mode}
          scale={mode === 'energy' ? 0.82 : 1}
        />
      ))}

      {/* Extra buildings if mock has 4+ */}
      {buildings.slice(3, 4).map((b) => (
        <TwinWarehouse key={b.id} position={[-2.5, 0, -6.5]} status={b.status} mode={mode} scale={0.7} />
      ))}

      {showBigPv ? <PvField position={[-11.5, 0, -7.5]} /> : <PvField position={[-12.5, 0, -9]} />}
      <EssCluster position={[9.2, 0, 5.2]} />
      <SubstationCluster position={[9.5, 0, -6]} />

      {/* Small trees as geometric cones — like reference landscaping dots */}
      {[
        [-14, 8],
        [-13, 9.5],
        [14, 7],
        [15, -9],
        [-15, -11],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.55, 0]}>
            <coneGeometry args={[0.4, 1.1, 6]} />
            <meshStandardMaterial color="#14532d" emissive="#166534" emissiveIntensity={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function ParkFlowOverlay({ mode, show }: { mode: ParkMode; show: boolean }) {
  if (!show) return null
  return <SceneFlows mode={mode} />
}
