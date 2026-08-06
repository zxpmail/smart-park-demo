import { useMemo } from 'react'
import type { BuildingHotspot } from '../mock/shared'
import type { ParkMode, ParkSceneProps } from './types'
import './ParkPhotoScene.css'

const SCENE_IMAGE: Record<ParkMode, string> = {
  status: '/park/overview.png',
  energy: '/park/energy.png',
  load: '/park/load.png',
  carbon: '/park/carbon.png',
}

/** Approximate hotspot anchors on each reference plate (percent of viewport) */
const ANCHORS: Record<ParkMode, { left: number; top: number }[]> = {
  status: [
    { left: 58, top: 42 },
    { left: 38, top: 48 },
    { left: 48, top: 62 },
    { left: 28, top: 55 },
  ],
  energy: [
    { left: 42, top: 38 },
    { left: 58, top: 52 },
    { left: 68, top: 44 },
    { left: 35, top: 58 },
  ],
  load: [
    { left: 36, top: 40 },
    { left: 52, top: 46 },
    { left: 64, top: 42 },
    { left: 48, top: 58 },
  ],
  carbon: [
    { left: 55, top: 40 },
    { left: 40, top: 48 },
    { left: 62, top: 52 },
    { left: 32, top: 56 },
  ],
}

const FLOW_CLASS: Record<ParkMode, string> = {
  status: 'park-photo__flows--status',
  energy: 'park-photo__flows--energy',
  load: 'park-photo__flows--load',
  carbon: 'park-photo__flows--carbon',
}

function HotspotCard({ building }: { building: BuildingHotspot }) {
  return (
    <div className={`park-photo-card park-photo-card--${building.status}`}>
      <div className="park-photo-card__name">{building.name}</div>
      <ul className="park-photo-card__metrics">
        {building.metrics.slice(0, 3).map((m) => (
          <li key={m.label}>
            <span>{m.label}</span>
            <strong>{m.value}</strong>
          </li>
        ))}
      </ul>
      {building.status === 'danger' && <span className="park-photo-card__pulse" aria-hidden />}
      {building.status === 'warn' && <span className="park-photo-card__pulse park-photo-card__pulse--warn" aria-hidden />}
    </div>
  )
}

export function ParkPhotoScene({ mode, buildings, showFlows = true }: ParkSceneProps) {
  const src = SCENE_IMAGE[mode]
  const anchors = ANCHORS[mode]

  const placed = useMemo(
    () =>
      buildings.map((b, i) => ({
        building: b,
        anchor: anchors[i % anchors.length],
      })),
    [buildings, anchors],
  )

  return (
    <div className="park-photo" data-mode={mode}>
      <div className="park-photo__stage">
        <img className="park-photo__img" src={src} alt="园区数字孪生实景" draggable={false} />
        <div className="park-photo__veil" />
        <div className="park-photo__scan" />

        {showFlows && (
          <div className={`park-photo__flows ${FLOW_CLASS[mode]}`} aria-hidden>
            <span className="park-photo__beam park-photo__beam--a" />
            <span className="park-photo__beam park-photo__beam--b" />
            <span className="park-photo__beam park-photo__beam--c" />
            <span className="park-photo__particle park-photo__particle--1" />
            <span className="park-photo__particle park-photo__particle--2" />
            <span className="park-photo__particle park-photo__particle--3" />
            <span className="park-photo__particle park-photo__particle--4" />
          </div>
        )}

        {placed.map(({ building, anchor }) => (
          <div
            key={building.id}
            className="park-photo__pin"
            style={{ left: `${anchor.left}%`, top: `${anchor.top}%` }}
          >
            <span className={`park-photo__dot park-photo__dot--${building.status}`} />
            <HotspotCard building={building} />
          </div>
        ))}
      </div>
    </div>
  )
}
