import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Stars, ContactShadows } from '@react-three/drei'
import type { ParkSceneProps } from './types'
import { ParkModel } from './ParkModel'
import { Hotspots } from './Hotspots'
import { EnergyFlows } from './EnergyFlows'
import './ParkCanvas.css'

export function ParkCanvas({ mode, buildings, showFlows = false }: ParkSceneProps) {
  return (
    <div className="park-canvas">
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
          shadow-camera-far={60}
          shadow-camera-left={-25}
          shadow-camera-right={25}
          shadow-camera-top={25}
          shadow-camera-bottom={-25}
        />
        <directionalLight position={[-10, 8, -12]} intensity={0.35} color="#67e8f9" />
        <pointLight position={[0, 6, 0]} intensity={0.4} distance={30} color="#38bdf8" />

        <Stars radius={80} depth={40} count={1200} factor={3} saturation={0} fade speed={0.4} />

        <ParkModel mode={mode} buildings={buildings} />
        <Hotspots buildings={buildings} />
        {showFlows ? <EnergyFlows /> : null}

        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.45}
          scale={50}
          blur={2.2}
          far={18}
          color="#000814"
        />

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
    </div>
  )
}
