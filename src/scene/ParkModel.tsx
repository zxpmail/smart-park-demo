import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import type { BuildingHotspot } from '../mock/shared'
import type { ParkMode } from './types'

type Props = {
  mode: ParkMode
  buildings: BuildingHotspot[]
}

const STATUS_EMISSIVE: Record<BuildingHotspot['status'], string> = {
  normal: '#22c55e',
  warn: '#f59e0b',
  danger: '#ef4444',
}

const STATUS_ACCENT: Record<BuildingHotspot['status'], string> = {
  normal: '#22d3ee',
  warn: '#fbbf24',
  danger: '#f87171',
}

const FACTORY_PRESETS: {
  size: [number, number, number]
  roofType: 'gable' | 'sawtooth' | 'flat'
  windows: number
}[] = [
  { size: [5.2, 2.8, 3.6], roofType: 'sawtooth', windows: 6 },
  { size: [4.4, 3.2, 3.2], roofType: 'gable', windows: 5 },
  { size: [5.8, 2.6, 4.0], roofType: 'flat', windows: 7 },
  { size: [3.8, 2.4, 3.0], roofType: 'gable', windows: 4 },
]

function bodyColor(mode: ParkMode, status: BuildingHotspot['status']) {
  if (mode === 'carbon') {
    return {
      color: '#0b1628',
      emissive: STATUS_EMISSIVE[status],
      emissiveIntensity: status === 'danger' ? 0.7 : 0.45,
    }
  }
  if (mode === 'energy') {
    return {
      color: '#0c4a6e',
      emissive: STATUS_ACCENT[status],
      emissiveIntensity: status === 'normal' ? 0.2 : 0.4,
    }
  }
  return {
    color: '#12304f',
    emissive: STATUS_ACCENT[status],
    emissiveIntensity: status === 'normal' ? 0.15 : 0.38,
  }
}

function FactoryBuilding({
  position,
  size,
  roofType,
  windows,
  mode,
  status,
}: {
  position: [number, number, number]
  size: [number, number, number]
  roofType: 'gable' | 'sawtooth' | 'flat'
  windows: number
  mode: ParkMode
  status: BuildingHotspot['status']
}) {
  const [w, h, d] = size
  const mat = bodyColor(mode, status)
  const pulseRef = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    if (!pulseRef.current || status !== 'danger') return
    const s = 1 + Math.sin(clock.getElapsedTime() * 3.2) * 0.08
    pulseRef.current.scale.set(s, 1, s)
    const m = pulseRef.current.material as { opacity: number }
    if ('opacity' in m) m.opacity = 0.25 + Math.sin(clock.getElapsedTime() * 3.2) * 0.2
  })

  const windowMats = useMemo(
    () =>
      Array.from({ length: windows }, (_, i) => {
        return -w / 2 + 0.55 + (i * (w - 1.1)) / Math.max(windows - 1, 1)
      }),
    [w, windows],
  )

  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.35, 0.16, d + 0.35]} />
        <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.8} />
      </mesh>

      <mesh position={[0, h / 2 + 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          color={mat.color}
          emissive={mat.emissive}
          emissiveIntensity={mat.emissiveIntensity}
          metalness={0.45}
          roughness={0.4}
        />
      </mesh>

      {[0.35, 0.7, 1.05].map((t) => (
        <mesh key={t} position={[0, 0.16 + h * Math.min(t, 0.92), d / 2 + 0.02]}>
          <boxGeometry args={[w * 0.98, 0.04, 0.04]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={0.35}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>
      ))}

      {windowMats.map((x, i) => (
        <mesh key={`win-${i}`} position={[x, 0.16 + h * 0.55, d / 2 + 0.03]}>
          <boxGeometry args={[0.42, 0.55, 0.06]} />
          <meshStandardMaterial
            color="#082f49"
            emissive="#67e8f9"
            emissiveIntensity={0.55 + (i % 3) * 0.1}
            metalness={0.2}
            roughness={0.15}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}

      <mesh position={[0, 0.45, d / 2 + 0.18]} castShadow>
        <boxGeometry args={[w * 0.35, 0.9, 0.35]} />
        <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.95, d / 2 + 0.22]}>
        <boxGeometry args={[w * 0.28, 0.08, 0.08]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.25} />
      </mesh>

      {roofType === 'flat' && (
        <>
          <mesh position={[0, h + 0.22, 0]} castShadow>
            <boxGeometry args={[w + 0.15, 0.12, d + 0.15]} />
            <meshStandardMaterial color="#0b1220" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[-w * 0.2, h + 0.45, 0]} castShadow>
            <boxGeometry args={[0.7, 0.35, 0.7]} />
            <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[w * 0.22, h + 0.4, -d * 0.15]} castShadow>
            <boxGeometry args={[0.55, 0.28, 0.55]} />
            <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.4} />
          </mesh>
        </>
      )}

      {roofType === 'gable' && (
        <mesh position={[0, h + 0.55, 0]} castShadow>
          <coneGeometry args={[Math.max(w, d) * 0.55, 1.0, 4]} />
          <meshStandardMaterial color="#0c1929" metalness={0.4} roughness={0.5} />
        </mesh>
      )}

      {roofType === 'sawtooth' &&
        Array.from({ length: 3 }, (_, i) => {
          const z = -d / 2 + 0.6 + i * ((d - 1.2) / 2)
          return (
            <group key={`tooth-${i}`} position={[0, h + 0.35, z]}>
              <mesh rotation={[0.35, 0, 0]} castShadow>
                <boxGeometry args={[w * 0.95, 0.08, 0.9]} />
                <meshStandardMaterial color="#0b1220" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.25, 0.15]} rotation={[0.9, 0, 0]}>
                <boxGeometry args={[w * 0.9, 0.05, 0.55]} />
                <meshStandardMaterial
                  color="#082f49"
                  emissive="#22d3ee"
                  emissiveIntensity={0.4}
                  transparent
                  opacity={0.7}
                />
              </mesh>
            </group>
          )
        })}

      {(
        [
          [-w / 2, -d / 2],
          [w / 2, -d / 2],
          [-w / 2, d / 2],
          [w / 2, d / 2],
        ] as [number, number][]
      ).map(([px, pz], i) => (
        <mesh key={`p-${i}`} position={[px, h / 2 + 0.16, pz]} castShadow>
          <boxGeometry args={[0.18, h + 0.05, 0.18]} />
          <meshStandardMaterial color="#1e3a5f" metalness={0.55} roughness={0.35} />
        </mesh>
      ))}

      {status === 'danger' && (
        <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.55, Math.max(w, d) * 0.72, 48]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.35} toneMapped={false} />
        </mesh>
      )}
      {status === 'warn' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.5, Math.max(w, d) * 0.62, 40]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.28} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}

function PvFarm({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[10.5, 7.5]} />
        <meshStandardMaterial color="#0a1528" metalness={0.2} roughness={0.9} />
      </mesh>

      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 7 }, (_, col) => {
          const x = -4.5 + col * 1.5
          const z = -2.8 + row * 1.35
          return (
            <group key={`pv-${row}-${col}`} position={[x, 0.35, z]} rotation={[-0.55, 0, 0]}>
              <mesh position={[-0.45, -0.25, 0.2]}>
                <boxGeometry args={[0.06, 0.5, 0.06]} />
                <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0.45, -0.25, 0.2]}>
                <boxGeometry args={[0.06, 0.5, 0.06]} />
                <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[1.25, 0.04, 0.85]} />
                <meshStandardMaterial color="#020617" metalness={0.85} roughness={0.18} />
              </mesh>
              <mesh position={[0, 0.025, 0]}>
                <boxGeometry args={[1.18, 0.01, 0.78]} />
                <meshStandardMaterial
                  color="#0c4a6e"
                  emissive="#22d3ee"
                  emissiveIntensity={0.45}
                  metalness={0.6}
                  roughness={0.2}
                  transparent
                  opacity={0.55}
                />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[1.28, 0.02, 0.88]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
              </mesh>
            </group>
          )
        }),
      )}

      {[-2.5, 0, 2.5].map((x, i) => (
        <mesh key={`inv-${i}`} position={[x, 0.45, 3.6]} castShadow>
          <boxGeometry args={[0.7, 0.9, 0.4]} />
          <meshStandardMaterial
            color="#1e293b"
            emissive="#facc15"
            emissiveIntensity={0.15}
            metalness={0.5}
            roughness={0.4}
          />
        </mesh>
      ))}
    </group>
  )
}

function EssYard({ position }: { position: [number, number, number] }) {
  const units: [number, number, number][] = [
    [0, 0, 0],
    [2.2, 0, 0],
    [0, 0, 1.8],
    [2.2, 0, 1.8],
    [4.4, 0, 0.9],
  ]
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, 0.01, 0.9]} receiveShadow>
        <planeGeometry args={[7, 4]} />
        <meshStandardMaterial color="#0a1626" metalness={0.15} roughness={0.92} />
      </mesh>
      {units.map(([x, , z], i) => (
        <group key={`ess-${i}`} position={[x, 0, z]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <boxGeometry args={[1.8, 1.7, 1.1]} />
            <meshStandardMaterial
              color="#134e4a"
              emissive="#2dd4bf"
              emissiveIntensity={0.22}
              metalness={0.55}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[0.92, 0.85, 0]}>
            <boxGeometry args={[0.05, 1.5, 0.95]} />
            <meshStandardMaterial color="#0f766e" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.55, 0.56]}>
            <boxGeometry args={[1.4, 0.06, 0.05]} />
            <meshStandardMaterial
              color="#5eead4"
              emissive="#2dd4bf"
              emissiveIntensity={0.9}
              toneMapped={false}
            />
          </mesh>
          {[-0.35, 0, 0.35].map((vy, vi) => (
            <mesh key={vi} position={[-0.92, 0.85 + vy, 0]}>
              <boxGeometry args={[0.04, 0.2, 0.7]} />
              <meshStandardMaterial color="#042f2e" metalness={0.4} roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[5.6, 0.7, 0.9]} castShadow>
        <boxGeometry args={[0.9, 1.4, 0.8]} />
        <meshStandardMaterial
          color="#1e3a5f"
          emissive="#38bdf8"
          emissiveIntensity={0.25}
          metalness={0.5}
          roughness={0.4}
        />
      </mesh>
    </group>
  )
}

function ChargingStation({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[0, 2.2, 4.4].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.7, 0]} castShadow>
            <boxGeometry args={[0.55, 1.4, 0.4]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.25, 0.22]}>
            <boxGeometry args={[0.35, 0.25, 0.05]} />
            <meshStandardMaterial color="#022c22" emissive="#4ade80" emissiveIntensity={0.7} />
          </mesh>
          <mesh position={[0, 0.05, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.55, 24]} />
            <meshStandardMaterial color="#111827" metalness={0.2} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Substation({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[2.4, 1.8, 1.6]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <boxGeometry args={[2.6, 0.15, 1.8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.4} roughness={0.5} />
      </mesh>
      {[-0.5, 0, 0.5].map((x, i) => (
        <mesh key={i} position={[x, 2.35, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.35}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.6, 1.85, 40]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.2} />
      </mesh>
    </group>
  )
}

function LightPole({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 3.2, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0.35, 3.15, 0]} rotation={[0, 0, -0.4]}>
        <boxGeometry args={[0.7, 0.06, 0.2]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} />
      </mesh>
      <pointLight position={[0.55, 3.05, 0]} intensity={0.55} distance={8} color="#7dd3fc" />
      <mesh position={[0.55, 3.05, 0]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.8, 6]} />
        <meshStandardMaterial color="#44403c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <coneGeometry args={[0.55, 1.2, 7]} />
        <meshStandardMaterial color="#14532d" emissive="#166534" emissiveIntensity={0.15} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <coneGeometry args={[0.38, 0.8, 7]} />
        <meshStandardMaterial color="#166534" roughness={0.75} />
      </mesh>
    </group>
  )
}

function RoadNetwork() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 3.2]} receiveShadow>
        <planeGeometry args={[42, 3.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.1} roughness={0.95} />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={`dash-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-18 + i * 2.8, 0.035, 3.2]}>
          <planeGeometry args={[1.2, 0.12]} />
          <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={0.15} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.5, 0.025, -2]} receiveShadow>
        <planeGeometry args={[2.6, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.1} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 5.2]} receiveShadow>
        <planeGeometry args={[42, 0.8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 48]} />
        <meshStandardMaterial color="#040b16" metalness={0.15} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.5]} receiveShadow>
        <planeGeometry args={[22, 14]} />
        <meshStandardMaterial color="#071525" metalness={0.25} roughness={0.85} />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={`gx-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-10 + i * 2, 0.015, -0.5]}>
          <planeGeometry args={[0.03, 14]} />
          <meshBasicMaterial color="#0e7490" transparent opacity={0.25} />
        </mesh>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={`gz-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -6.5 + i * 2]}>
          <planeGeometry args={[22, 0.03]} />
          <meshBasicMaterial color="#0e7490" transparent opacity={0.25} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[22, 26, 64]} />
        <meshBasicMaterial color="#0891b2" transparent opacity={0.08} />
      </mesh>
    </group>
  )
}

function Fence() {
  const posts: [number, number][] = []
  for (let x = -22; x <= 22; x += 2.5) {
    posts.push([x, -16], [x, 14])
  }
  for (let z = -16; z <= 14; z += 2.5) {
    posts.push([-22, z], [22, z])
  }
  return (
    <group>
      {posts.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.55, z]}>
          <boxGeometry args={[0.08, 1.1, 0.08]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

export function ParkModel({ mode, buildings }: Props) {
  return (
    <group>
      <Ground />
      <RoadNetwork />
      <Fence />

      {buildings.map((b, i) => {
        const preset = FACTORY_PRESETS[i % FACTORY_PRESETS.length]
        return (
          <FactoryBuilding
            key={b.id}
            position={[b.position[0], 0, b.position[2]]}
            size={preset.size}
            roofType={preset.roofType}
            windows={preset.windows}
            mode={mode}
            status={b.status}
          />
        )
      })}

      <PvFarm position={[-12.5, 0, -7]} />
      <EssYard position={[9.5, 0, 6.5]} />
      <ChargingStation position={[10, 0, -5]} />
      <Substation position={[0, 0, -8.5]} />

      <LightPole position={[-12, 0, 3.2]} />
      <LightPole position={[-2, 0, 3.2]} />
      <LightPole position={[8, 0, 3.2]} />
      <LightPole position={[16, 0, 3.2]} />
      <LightPole position={[-7.5, 0, -6]} />

      <Tree position={[-18, 0, 6]} />
      <Tree position={[-16.5, 0, 8]} />
      <Tree position={[18, 0, 8]} />
      <Tree position={[17, 0, -8]} />
      <Tree position={[-18, 0, -10]} />

      <mesh position={[7.5, 1.4, -2.5]} castShadow>
        <cylinderGeometry args={[0.55, 0.85, 2.8, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.55} />
      </mesh>
      <mesh position={[7.5, 2.95, -2.5]}>
        <cylinderGeometry args={[0.4, 0.55, 0.35, 16]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  )
}
