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
  mesh.castShadow = false;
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
  const colliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }> = [];
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.size.x, spec.size.y),
    MATERIALS.asphalt,
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const streetWidth = spec.id === 'old-quarter' ? 7 : 10;
  for (let side of [-1, 1]) {
    for (let index = 0; index < 7; index++) {
      const width = 5 + random() * 5;
      const depth = 5 + random() * 6;
      const height = 3.2 + random() * 4.8;
      const x = side * (streetWidth / 2 + 3 + random() * 5);
      const z = -spec.size.y / 2 + index * (spec.size.y / 7) + (random() - 0.5) * 2;
      const building = new THREE.Group();
      building.position.set(x, 0, z);
      building.rotation.y = (random() - 0.5) * 0.08;
      building.name = 'enterable-ruined-building';
      group.add(building);
      const wallMaterial = random() > 0.55 ? MATERIALS.plaster : MATERIALS.fadedPlaster;
      const wall = 0.24;
      const doorway = 1.25;
      const frontSegment = (width - doorway) / 2;
      const addCollider = (cx: number, cz: number, w: number, d: number) => colliders.push({
        minX: spec.origin.x + x + cx - w / 2, maxX: spec.origin.x + x + cx + w / 2,
        minZ: spec.origin.z + z + cz - d / 2, maxZ: spec.origin.z + z + cz + d / 2,
      });
      addCollider(-(doorway / 2 + frontSegment / 2), -depth / 2, frontSegment, wall);
      addCollider(doorway / 2 + frontSegment / 2, -depth / 2, frontSegment, wall);
      addCollider(0, depth / 2, width, wall);
      addCollider(-width / 2, 0, wall, depth);
      addCollider(width / 2, 0, wall, depth);
      // Front facade has a real doorway; side and rear walls define an interior volume.
      addBox(building, new THREE.BoxGeometry(frontSegment, height, wall), wallMaterial,
        new THREE.Vector3(-(doorway / 2 + frontSegment / 2), height / 2, -depth / 2));
      addBox(building, new THREE.BoxGeometry(frontSegment, height, wall), wallMaterial,
        new THREE.Vector3(doorway / 2 + frontSegment / 2, height / 2, -depth / 2));
      addBox(building, new THREE.BoxGeometry(doorway, Math.max(0.35, height - 2.25), wall), wallMaterial,
        new THREE.Vector3(0, height - Math.max(0.35, height - 2.25) / 2, -depth / 2));
      addBox(building, new THREE.BoxGeometry(wall, height, depth), wallMaterial,
        new THREE.Vector3(-width / 2, height / 2, 0));
      addBox(building, new THREE.BoxGeometry(wall, height, depth), wallMaterial,
        new THREE.Vector3(width / 2, height / 2, 0));
      addBox(building, new THREE.BoxGeometry(width, height, wall), wallMaterial,
        new THREE.Vector3(0, height / 2, depth / 2));
      addBox(building, new THREE.BoxGeometry(width, 0.18, depth), MATERIALS.rubble,
        new THREE.Vector3(0, 0.02, 0));
      // Collapsed roof sections leave sightlines into the ruined interiors.
      addBox(building, new THREE.BoxGeometry(width * 0.42, 0.22, depth * 0.7), MATERIALS.brick,
        new THREE.Vector3(-width * 0.28, height + 0.05, depth * 0.08));
      addBox(building, new THREE.BoxGeometry(width * 0.28, 0.22, depth * 0.34), MATERIALS.brick,
        new THREE.Vector3(width * 0.34, height + 0.05, -depth * 0.28));
      // Interior furniture silhouettes and a broken doorway threshold.
      addBox(building, new THREE.BoxGeometry(1.1, 0.75, 0.48), MATERIALS.rubble,
        new THREE.Vector3(width * 0.2, 0.48, depth * 0.12));
      addBox(building, new THREE.BoxGeometry(0.12, 1.45, 0.14), MATERIALS.brick,
        new THREE.Vector3(-width * 0.28, 0.73, depth * 0.22));
      addBox(building, new THREE.BoxGeometry(doorway, 0.12, 0.5), MATERIALS.brick,
        new THREE.Vector3(0, 0.06, -depth / 2 - 0.08));

      for (let floor = 0; floor < Math.max(1, Math.floor(height / 2.4)); floor++) {
        const window = addBox(
          group, new THREE.BoxGeometry(0.95, 1.1, 0.08),
          MATERIALS.glass,
          new THREE.Vector3(x + (random() - 0.5) * width * 0.6, 1.45 + floor * 2.25, z - depth / 2 - 0.06),
        );
        window.name = 'dark-window-opening';
      }

      for (let rubbleIndex = 0; rubbleIndex < 2; rubbleIndex++) {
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
  group.userData.colliders = colliders;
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
