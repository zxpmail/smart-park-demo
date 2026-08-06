import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Stars, ContactShadows } from '@react-three/drei'
import type { ParkSceneProps } from './types'
import { ParkModel } from './ParkModel'
import { Hotspots } from './Hotspots'
import { EnergyFlows } from './EnergyFlows'
import { ParkPhotoScene } from './ParkPhotoScene'
import './ParkCanvas.css'

function Park3DScene({ mode, buildings, showFlows = false }: ParkSceneProps) {
  return (
    <Canvas shadows dpr={[1, 1.75]}>
      <color attach="background" args={['#020b1c']} />
      <fog attach="fog" args={['#020b1c', 32, 78]} />
      <PerspectiveCamera makeDefault position={[18, 13, 20]} fov={40} near={0.1} far={220} />
      <ambientLight intensity={0.28} />
      <hemisphereLight args={['#1e3a5f', '#020617', 0.45]} />
      <directionalLight
        castShadow
        position={[14, 20, 10]}
        intensity={1.35}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight position={[-10, 8, -12]} intensity={0.35} color="#67e8f9" />
      <Stars radius={80} depth={40} count={800} factor={3} saturation={0} fade speed={0.4} />
      <ParkModel mode={mode} buildings={buildings} />
      <Hotspots buildings={buildings} />
      {showFlows ? <EnergyFlows /> : null}
      <ContactShadows position={[0, 0.01, 0]} opacity={0.45} scale={50} blur={2.2} far={18} color="#000814" />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={12}
        maxDistance={42}
        minPolarAngle={0.3}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 1, 0]}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  )
}

/** Default: photoreal reference plates; optional lightweight 3D twin toggle */
export function ParkCanvas(props: ParkSceneProps) {
  const [view, setView] = useState<'photo' | '3d'>('photo')

  return (
    <div className="park-canvas">
      <div className="park-canvas__toolbar">
        <button
          type="button"
          className={view === 'photo' ? 'is-active' : ''}
          onClick={() => setView('photo')}
        >
          实景渲染
        </button>
        <button
          type="button"
          className={view === '3d' ? 'is-active' : ''}
          onClick={() => setView('3d')}
        >
          三维孪生
        </button>
      </div>
      <div className="park-canvas__viewport">
        {view === 'photo' ? <ParkPhotoScene {...props} /> : <Park3DScene {...props} />}
      </div>
    </div>
  )
}
