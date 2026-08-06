import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, ContactShadows } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import type { ParkSceneProps } from './types'
import { ParkModel, ParkFlowOverlay, WAREHOUSE_SLOTS } from './ParkModel'
import { Hotspots } from './Hotspots'
import './ParkCanvas.css'

export function ParkCanvas({ mode, buildings, showFlows = false }: ParkSceneProps) {
  // Snap hotspot anchors to twin warehouse slots for label alignment
  const placed = buildings.map((b, i) => ({
    ...b,
    position: [
      WAREHOUSE_SLOTS[i % WAREHOUSE_SLOTS.length][0],
      3.2,
      WAREHOUSE_SLOTS[i % WAREHOUSE_SLOTS.length][2],
    ] as [number, number, number],
  }))

  return (
    <div className="park-canvas">
      <Canvas shadows dpr={[1, 1.6]} gl={{ antialias: true, toneMappingExposure: 1.15 }}>
        <color attach="background" args={['#030b1a']} />
        <fog attach="fog" args={['#030b1a', 26, 55]} />

        <PerspectiveCamera makeDefault position={[16, 14, 16]} fov={38} near={0.1} far={200} />

        <ambientLight intensity={0.22} />
        <hemisphereLight args={['#1e3a5f', '#020617', 0.4]} />
        <directionalLight
          castShadow
          position={[10, 18, 8]}
          intensity={1.2}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[-8, 6, -6]} intensity={0.45} color="#22d3ee" />
        <pointLight position={[0, 8, 2]} intensity={0.55} distance={28} color="#38bdf8" />

        <ParkModel mode={mode} buildings={buildings} />
        <ParkFlowOverlay mode={mode} show={!!showFlows} />
        <Hotspots buildings={placed} />

        <ContactShadows
          position={[0, 0.02, 0]}
          opacity={0.55}
          scale={40}
          blur={2.4}
          far={16}
          color="#000814"
        />

        <EffectComposer enableNormalPass={false}>
          <Bloom
            intensity={1.15}
            luminanceThreshold={0.22}
            luminanceSmoothing={0.4}
            mipmapBlur
          />
          <Vignette offset={0.25} darkness={0.55} />
        </EffectComposer>

        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={12}
          maxDistance={34}
          minPolarAngle={0.55}
          maxPolarAngle={Math.PI / 2.35}
          target={[0, 0.8, 0]}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
    </div>
  )
}
