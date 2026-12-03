import * as THREE from 'three';
import type { GameQualityProfile, QualityTier } from './gameTypes';

export const QUALITY_PROFILES: Record<QualityTier, GameQualityProfile> = {
  low: {
    tier: 'low', pixelRatioCap: 0.9, shadows: false, shadowMapSize: 512,
    antialias: false, postProcessing: false, viewDistance: 170, foliageDensity: 0.25,
  },
  balanced: {
    tier: 'balanced', pixelRatioCap: 1.2, shadows: true, shadowMapSize: 1024,
    antialias: false, postProcessing: false, viewDistance: 245, foliageDensity: 0.65,
  },
  high: {
    tier: 'high', pixelRatioCap: 1.55, shadows: true, shadowMapSize: 1536,
    antialias: true, postProcessing: false, viewDistance: 330, foliageDensity: 1,
  },
};

export function chooseInitialQuality(memory = 4, cores = 4, coarsePointer = false): QualityTier {
  if (coarsePointer && (memory <= 6 || cores <= 6)) return 'low';
  if (memory >= 8 && cores >= 8 && !coarsePointer) return 'high';
  return 'balanced';
}

export function applyQuality(renderer: THREE.WebGLRenderer, profile: GameQualityProfile): void {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.pixelRatioCap));
  renderer.shadowMap.enabled = profile.shadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;
}
