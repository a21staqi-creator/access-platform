import * as THREE from 'three';
import type { LocomotionState } from '../core/gameTypes';

/** Cross-fades a discovered animation set without restarting fallback clips every frame. */
export class CharacterAnimator {
  private requestedState: LocomotionState = 'idle';
  private activeState: LocomotionState | null = null;
  private activeAction: THREE.AnimationAction | null = null;
  private readonly fadeSeconds = 0.22;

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
    this.requestedState = next;
    const targetState = this.actions[next] ? next : (this.actions.idle ? 'idle' : this.firstAvailableState());
    if (!targetState) return;
    const target = this.actions[targetState];
    if (!target || target === this.activeAction) return;

    target.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(this.fadeSeconds).play();
    this.activeAction?.fadeOut(this.fadeSeconds);
    this.activeAction = target;
    this.activeState = targetState;
  }

  update(deltaSeconds: number, speedRatio = 1): void {
    if (this.activeAction) {
      const ratio = this.activeState === 'run' && this.requestedState === 'run' ? speedRatio : 1;
      this.activeAction.setEffectiveTimeScale(THREE.MathUtils.clamp(ratio, 0.65, 1.55));
    }
    this.mixer.update(Math.min(Math.max(deltaSeconds, 0), 0.05));
  }

  private firstAvailableState(): LocomotionState | null {
    return (['walk', 'run', 'turn', 'idle'] as const).find((state) => Boolean(this.actions[state])) ?? null;
  }

  dispose(): void {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.mixer.getRoot());
    this.activeAction = null;
    this.activeState = null;
  }
}
