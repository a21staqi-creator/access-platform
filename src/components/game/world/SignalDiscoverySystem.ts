import * as THREE from 'three';

export interface SignalPoint {
  id: string;
  title: string;
  position: THREE.Vector3;
  hint: string;
  discovered: boolean;
  marker: THREE.Group;
}

const SIGNALS: Array<Omit<SignalPoint, 'discovered' | 'marker'>> = [
  { id: 'old-radio', title: 'رادیوی خاموش', position: new THREE.Vector3(-17, 0, -28), hint: 'پیامی قدیمی در میان نویزها باقی مانده است.' },
  { id: 'market-ledger', title: 'دفتر بازار', position: new THREE.Vector3(18, 0, -92), hint: 'ردی از آخرین روزهای بازار پیدا شد.' },
  { id: 'courtyard-mark', title: 'نشان حیاط', position: new THREE.Vector3(-21, 0, -158), hint: 'علامتی روی دیوار مسیر بعدی را نشان می‌دهد.' },
  { id: 'orchard-beacon', title: 'فرستنده باغ', position: new THREE.Vector3(22, 0, -226), hint: 'سیگنال اصلی از سمت باغ‌ها می‌آید.' },
];

export class SignalDiscoverySystem {
  private readonly points: SignalPoint[];
  private readonly root = new THREE.Group();
  private nearestId: string | null = null;

  constructor(private readonly scene: THREE.Scene) {
    this.root.name = 'signal-discovery-points';
    this.points = SIGNALS.map((source, index) => {
      const marker = new THREE.Group();
      marker.position.copy(source.position);
      const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xc6f432, transparent: true, opacity: 0.72 });
      const coreMaterial = new THREE.MeshBasicMaterial({ color: 0xc6f432 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 8, 32), ringMaterial);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.12;
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), coreMaterial);
      core.position.y = 1.15;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8),
        new THREE.MeshBasicMaterial({ color: 0x829c2d }),
      );
      stem.position.y = 0.62;
      marker.add(ring, core, stem);
      marker.userData.phase = index * 1.7;
      this.root.add(marker);
      return { ...source, discovered: false, marker };
    });
    this.scene.add(this.root);
  }

  update(position: THREE.Vector3, elapsed: number): SignalPoint | null {
    let nearest: SignalPoint | null = null;
    let nearestDistance = 5.2;
    for (const point of this.points) {
      if (point.discovered) continue;
      const phase = point.marker.userData.phase as number;
      point.marker.position.y = Math.sin(elapsed * 1.7 + phase) * 0.08;
      point.marker.rotation.y = elapsed * 0.55 + phase;
      const distance = Math.hypot(position.x - point.position.x, position.z - point.position.z);
      if (distance < nearestDistance) {
        nearest = point;
        nearestDistance = distance;
      }
    }
    this.nearestId = nearest?.id ?? null;
    return nearest;
  }

  activate(id: string): SignalPoint | null {
    const point = this.points.find((item) => item.id === id && !item.discovered);
    if (!point || this.nearestId !== id) return null;
    point.discovered = true;
    point.marker.visible = false;
    return point;
  }

  getDiscoveredCount(): number {
    return this.points.filter((point) => point.discovered).length;
  }

  getTotalCount(): number {
    return this.points.length;
  }

  dispose(): void {
    this.scene.remove(this.root);
    this.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    });
  }
}
