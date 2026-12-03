import * as THREE from 'three';
import { createDistrict, disposeDistrict, type DistrictSpec } from './BaghestanDistrict';

/** Loads nearby exploration districts and releases distant geometry. */
export class BaghestanWorld {
  private readonly loaded = new Map<string, THREE.Group>();
  private readonly loadRadius = 104;
  private readonly unloadRadius = 142;

  constructor(
    private readonly scene: THREE.Scene,
    private readonly districts: DistrictSpec[],
  ) {}

  update(position: THREE.Vector3): void {
    for (const spec of this.districts) {
      const dx = position.x - spec.origin.x;
      const dz = position.z - spec.origin.z;
      const distance = Math.hypot(dx, dz);
      const current = this.loaded.get(spec.id);

      if (!current && distance <= this.loadRadius) {
        const district = createDistrict(spec);
        this.scene.add(district);
        this.loaded.set(spec.id, district);
      } else if (current && distance > this.unloadRadius) {
        this.scene.remove(current);
        disposeDistrict(current);
        this.loaded.delete(spec.id);
      }
    }
  }

  dispose(): void {
    for (const district of this.loaded.values()) {
      this.scene.remove(district);
      disposeDistrict(district);
    }
    this.loaded.clear();
  }

  getLoadedDistrictIds(): string[] {
    return [...this.loaded.keys()];
  }
}
