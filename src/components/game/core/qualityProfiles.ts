import * as THREE from 'three';
import type { GameQualityProfile, QualityTier } from './gameTypes';

export const QUALITY_PROFILES: Record<QualityTier, GameQualityProfile> = {
  low: {
    tier: 'low', pixelRatioCap: 1, shadows: false, shadowMapSize: 512,
    antialias: false, postProcessing: false, viewDistance: 95, foliageDensity: 0.35,
  },
  balanced: {
    tier: 'balanced', pixelRatioCap: 1.35, shadows: true, shadowMapSize: 1024,
    antialias: false, postProcessing: false, viewDistance: 165, foliageDensity: 0.7,
  },
  high: {
    tier: 'high', pixelRatioCap: 1.7, shadows: true, shadowMapSize: 2048,
    antialias: true, postProcessing: true, viewDistance: 260, foliageDensity: 1,
  },
};

export function chooseInitialQuality(memory = 4, cores = 4, coarsePointer = false): QualityTier {
  if (coarsePointer && (memory <= 4 || cores <= 4)) return 'low';
  if (memory >= 8 && cores >= 8) return 'high';
  return 'balanced';
}

export function applyQuality(renderer: THREE.WebGLRenderer, profile: GameQualityProfile): void {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap));
  renderer.shadowMap.enabled = profile.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}
