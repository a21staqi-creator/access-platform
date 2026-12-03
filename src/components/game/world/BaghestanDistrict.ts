import * as THREE from 'three';

export type DistrictKind = 'old-quarter' | 'residential' | 'orchard-edge' | 'market-lane';

export interface DistrictSpec {
  id: DistrictKind;
  title: string;
  origin: THREE.Vector3;
  size: THREE.Vector2;
  seed: number;
}

const MATERIALS = {
  plaster: new THREE.MeshStandardMaterial({ color: 0x9b8a72, roughness: 0.96 }),
  fadedPlaster: new THREE.MeshStandardMaterial({ color: 0x746b5c, roughness: 1 }),
  brick: new THREE.MeshStandardMaterial({ color: 0x76513f, roughness: 0.98 }),
  asphalt: new THREE.MeshStandardMaterial({ color: 0x292a28, roughness: 0.99 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x18232a, roughness: 0.32, metalness: 0.12 }),
  rubble: new THREE.MeshStandardMaterial({ color: 0x62594d, roughness: 1 }),
};

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function addBox(
  parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material,
  position: THREE.Vector3, rotationY = 0,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.rotation.y = rotationY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Original Baghestan-inspired environment blockout.
 * Replace modular blockout pieces with licensed, authored GLB assets as they arrive.
 */
export function createDistrict(spec: DistrictSpec): THREE.Group {
  const group = new THREE.Group();
  group.name = `district:${spec.id}`;
  group.position.copy(spec.origin);
  const random = seeded(spec.seed);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.size.x, spec.size.y),
    MATERIALS.asphalt,
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const streetWidth = spec.id === 'old-quarter' ? 7 : 10;
  for (let side of [-1, 1]) {
    for (let index = 0; index < 9; index++) {
      const width = 5 + random() * 5;
      const depth = 5 + random() * 6;
      const height = 3.2 + random() * 4.8;
      const x = side * (streetWidth / 2 + 3 + random() * 5);
      const z = -spec.size.y / 2 + index * (spec.size.y / 9) + (random() - 0.5) * 2;
      const shell = addBox(
        group, new THREE.BoxGeometry(width, height, depth),
        random() > 0.55 ? MATERIALS.plaster : MATERIALS.fadedPlaster,
        new THREE.Vector3(x, height / 2, z), (random() - 0.5) * 0.08,
      );
      shell.name = 'ruined-building-shell';
      const roof = addBox(
        group, new THREE.BoxGeometry(width * 1.04, 0.22, depth * 1.04),
        MATERIALS.brick, new THREE.Vector3(x, height + 0.05, z),
      );
      roof.name = 'broken-roof-slab';

      for (let floor = 0; floor < Math.max(1, Math.floor(height / 2.4)); floor++) {
        const window = addBox(
          group, new THREE.BoxGeometry(0.95, 1.1, 0.08),
          MATERIALS.glass,
          new THREE.Vector3(x + (random() - 0.5) * width * 0.6, 1.45 + floor * 2.25, z - depth / 2 - 0.06),
        );
        window.name = 'dark-window-opening';
      }

      for (let rubbleIndex = 0; rubbleIndex < 3; rubbleIndex++) {
        const size = 0.25 + random() * 0.9;
        const debris = addBox(
          group, new THREE.BoxGeometry(size * 1.4, size * 0.35, size),
          MATERIALS.rubble,
          new THREE.Vector3(x + (random() - 0.5) * width, size * 0.12, z + (random() - 0.5) * depth),
          random() * Math.PI,
        );
        debris.name = 'street-debris';
      }
    }
  }

  group.userData.district = spec.id;
  group.userData.streamBounds = new THREE.Box3().setFromObject(group);
  return group;
}

export function disposeDistrict(group: THREE.Group): void {
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    // Shared materials are owned by the district material registry.
  });
}
