import type { BuildingHotspot } from '../mock/shared'

export type ParkMode = 'status' | 'energy' | 'load' | 'carbon'

export type ParkSceneProps = {
  mode: ParkMode
  buildings: BuildingHotspot[]
  showFlows?: boolean
}
