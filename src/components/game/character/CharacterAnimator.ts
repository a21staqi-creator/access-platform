import * as THREE from 'three';
import type { LocomotionState } from '../core/gameTypes';

/**
 * Animation state adapter for a licensed, locally hosted humanoid GLB.
 * It never assumes clip names: callers provide the discovered clip map.
 */
export class CharacterAnimator {
  private state: LocomotionState = 'idle';
  private readonly fadeSeconds = 0.2;

  constructor(
    private readonly mixer: THREE.AnimationMixer,
    private readonly actions: Partial<Record<LocomotionState, THREE.AnimationAction>>,
  ) {
    Object.values(actions).forEach((action) => {
      action?.setLoop(THREE.LoopRepeat, Infinity);
      action?.setEffectiveWeight(0);
    });
    this.transition('idle');
  }

  transition(next: LocomotionState): void {
    if (next === this.state && this.actions[next]?.isRunning()) return;
    const target = this.actions[next] ?? this.actions.idle;
    if (!target) return;
    const previous = this.actions[this.state];
    target.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(this.fadeSeconds).play();
    previous?.fadeOut(this.fadeSeconds);
    this.state = next;
  }

  update(deltaSeconds: number, speedRatio = 1): void {
    const locomotion = this.actions[this.state];
    if (locomotion) locomotion.setEffectiveTimeScale(THREE.MathUtils.clamp(speedRatio, 0.65, 1.55));
    this.mixer.update(Math.min(deltaSeconds, 0.05));
  }

  dispose(): void {
    this.mixer.stopAllAction();
    this.mixer.getRoot().traverse((object) => {
      if (object instanceof THREE.SkinnedMesh) object.skeleton.dispose();
    });
  }
}
