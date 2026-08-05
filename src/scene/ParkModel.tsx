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

function buildingMaterial(mode: ParkMode, status: BuildingHotspot['status']) {
  if (mode === 'carbon') {
    return {
      color: '#0f172a',
      emissive: STATUS_EMISSIVE[status],
      emissiveIntensity: 0.55,
      metalness: 0.35,
      roughness: 0.45,
    }
  }

  return {
    color: '#0ea5e9',
    emissive: STATUS_ACCENT[status],
    emissiveIntensity: status === 'normal' ? 0.18 : 0.35,
    metalness: 0.4,
    roughness: 0.35,
  }
}

const FACTORY_SIZES: [number, number, number][] = [
  [4.2, 2.4, 3.2],
  [3.6, 2.8, 2.8],
  [5.0, 2.2, 3.6],
]

export function ParkModel({ mode, buildings }: Props) {
  return (
    <group>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 36]} />
        <meshStandardMaterial color="#06101f" metalness={0.2} roughness={0.9} />
      </mesh>

      {/* Ground grid accent strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[40, 28]} />
        <meshStandardMaterial color="#0a1a33" metalness={0.15} roughness={0.85} />
      </mesh>

      {/* Warehouse / factory boxes at hotspot positions */}
      {buildings.slice(0, 3).map((b, i) => {
        const [w, h, d] = FACTORY_SIZES[i % FACTORY_SIZES.length]
        const mat = buildingMaterial(mode, b.status)
        return (
          <mesh
            key={b.id}
            position={[b.position[0], h / 2, b.position[2]]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        )
      })}

      {/* PV array — thin dark panels with cyan edge */}
      <group position={[-10, 0.08, -6]}>
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: 6 }, (_, col) => (
            <group key={`pv-${row}-${col}`} position={[col * 1.35, 0, row * 1.6]}>
              <mesh>
                <boxGeometry args={[1.15, 0.05, 1.35]} />
                <meshStandardMaterial color="#0b1220" metalness={0.7} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.01, 0]}>
                <boxGeometry args={[1.2, 0.02, 1.4]} />
                <meshStandardMaterial
                  color="#083344"
                  emissive="#22d3ee"
                  emissiveIntensity={0.35}
                  metalness={0.5}
                  roughness={0.3}
                  transparent
                  opacity={0.55}
                />
              </mesh>
            </group>
          )),
        )}
      </group>

      {/* Battery storage cubes */}
      {[
        [8, 0.6, 5],
        [9.4, 0.6, 5],
        [8.7, 0.6, 6.3],
      ].map(([x, y, z], i) => (
        <mesh key={`bat-${i}`} position={[x, y, z]} castShadow>
          <boxGeometry args={[1.0, 1.2, 0.85]} />
          <meshStandardMaterial
            color="#134e4a"
            emissive="#2dd4bf"
            emissiveIntensity={0.25}
            metalness={0.55}
            roughness={0.35}
          />
        </mesh>
      ))}

      {/* Simple roadway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 2]}>
        <planeGeometry args={[36, 2.2]} />
        <meshStandardMaterial color="#111827" metalness={0.1} roughness={0.95} />
      </mesh>
    </group>
  )
}
