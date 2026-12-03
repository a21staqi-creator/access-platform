import * as THREE from 'three';

export type QualityTier = 'low' | 'balanced' | 'high';
export type LocomotionState = 'idle' | 'walk' | 'run' | 'turn';
export type ExplorationToolId = 'spectral-scanner' | 'signal-beacon' | 'pulse-shield';

export interface GameQualityProfile {
  tier: QualityTier;
  pixelRatioCap: number;
  shadows: boolean;
  shadowMapSize: 512 | 1024 | 1536 | 2048;
  antialias: boolean;
  postProcessing: boolean;
  viewDistance: number;
  foliageDensity: number;
}

export interface CharacterRig {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  clips: Map<LocomotionState, THREE.AnimationAction>;
  active?: THREE.AnimationAction;
}

export interface GameAssetManifestEntry {
  id: string;
  url: string;
  kind: 'character' | 'environment' | 'prop' | 'texture';
  license: string;
  version: string;
  mobileSafe: boolean;
}
