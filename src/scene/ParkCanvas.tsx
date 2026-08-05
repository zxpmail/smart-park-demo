import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import type { ParkSceneProps } from './types'
import { ParkModel } from './ParkModel'
import { Hotspots } from './Hotspots'
import { EnergyFlows } from './EnergyFlows'
import './ParkCanvas.css'

export function ParkCanvas({ mode, buildings, showFlows = false }: ParkSceneProps) {
  return (
    <div className="park-canvas">
      <Canvas shadows dpr={[1, 1.5]}>
        <color attach="background" args={['#020b1c']} />
        <fog attach="fog" args={['#020b1c', 28, 70]} />

        <PerspectiveCamera makeDefault position={[16, 14, 18]} fov={42} near={0.1} far={200} />

        <ambientLight intensity={0.35} />
        <directionalLight
          castShadow
          position={[12, 18, 8]}
          intensity={1.15}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-8, 6, -10]} intensity={0.25} color="#67e8f9" />

        <ParkModel mode={mode} buildings={buildings} />
        <Hotspots buildings={buildings} />
        {showFlows ? <EnergyFlows /> : null}

        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={10}
          maxDistance={40}
          minPolarAngle={0.35}
          maxPolarAngle={Math.PI / 2.15}
          target={[0, 0.5, 0]}
        />
      </Canvas>
    </div>
  )
}
