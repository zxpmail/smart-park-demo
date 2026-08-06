import { Html } from '@react-three/drei'
import type { BuildingHotspot } from '../mock/shared'
import './Hotspots.css'

type Props = {
  buildings: BuildingHotspot[]
}

export function Hotspots({ buildings }: Props) {
  return (
    <group>
      {buildings.slice(0, 3).map((b) => (
        <Html
          key={b.id}
          position={[b.position[0], b.position[1], b.position[2]]}
          center
          distanceFactor={14}
          occlude={false}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[100, 0]}
        >
          <div className={`park-hotspot park-hotspot--${b.status}`} data-status={b.status}>
            <div className="park-hotspot__name">{b.name}</div>
            <ul className="park-hotspot__metrics">
              {b.metrics.slice(0, 2).map((m) => (
                <li key={m.label}>
                  <span className="park-hotspot__label">{m.label}</span>
                  <span className="park-hotspot__value">{m.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </Html>
      ))}
    </group>
  )
}
