import type { GameAssetManifestEntry } from './gameTypes';

/**
 * Only assets that have been downloaded, licensed, optimized and committed
 * should be added here. No third-party runtime URLs are accepted by default.
 */
export const ZERO_SIGNAL_ASSETS: GameAssetManifestEntry[] = [
  {
    id: 'field-explorer-character',
    url: '/game-assets/characters/field-explorer.glb',
    kind: 'character',
    license: 'PENDING — add only after license verification',
    version: 'not-installed',
    mobileSafe: false,
  },
  {
    id: 'baghestan-modular-environment',
    url: '/game-assets/world/baghestan-modular-pack.glb',
    kind: 'environment',
    license: 'PENDING — add only after license verification',
    version: 'not-installed',
    mobileSafe: false,
  },
];

export function getInstalledAssets(): GameAssetManifestEntry[] {
  return ZERO_SIGNAL_ASSETS.filter(
    (asset) => asset.mobileSafe && !asset.version.includes('not-installed') && !asset.license.startsWith('PENDING'),
  );
}
