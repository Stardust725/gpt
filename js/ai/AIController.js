// AI 驱动器：定时读快照 → 决策 → 延时后产出 Command 交给部署系统。依赖：AIStrategy。

import { AIStrategy } from './AIStrategy.js';

export class AIController {
  constructor(state, bus, deploymentSystem, difficulty) {
    this.state = state;
    this.bus = bus;
    this.deploymentSystem = deploymentSystem;
    this.difficulty = difficulty;
    this.playerId = 1;
    this.thinkTimer = 0;
    this.pending = null;
  }

  reset() {
    this.thinkTimer = 0;
    this.pending = null;
  }

  tick(dt) {
    const state = this.state;
    if (state.phase !== 'battle' && state.phase !== 'overtime') return;

      this.thinkTimer -= dt;
      if (this.thinkTimer <= 0 && !this.pending) {
        this.thinkTimer = this.difficulty.thinkInterval;
        const snap = this._snapshot();
        const decision = AIStrategy.decide(snap, this.difficulty);
        if (decision) {
          this.pending = {
             command: {
                type: 'deploy',
                playerId: this.playerId,
                cardInstanceId: decision.cardInstanceId,
                x: decision.x,
                y: decision.y,
             },
             fireAt: state.elapsed + this.difficulty.reactionTime,
          };
        }
      }

      if (this.pending && state.elapsed >= this.pending.fireAt) {
        this.deploymentSystem.enqueueCommand(this.pending.command);
        this.pending = null;
      }
  }

  _snapshot() {
    const state = this.state;
    const me = state.getPlayer(1);
    const enemy = state.getPlayer(0);
    const living = [...state.entities.values()].filter((e) => e.hp > 0);
    return {
      me: { elixir: me.elixir, hand: me.hand },
      enemy: {



             elixir: enemy.elixir,
             units: living.filter((e) => e.owner === 0 && e.kind === 'unit'),
             towers: living.filter((e) => e.owner === 0 && e.kind === 'tower'),
          },
          mine: {
             units: living.filter((e) => e.owner === 1 && e.kind === 'unit'),
             towers: living.filter((e) => e.owner === 1 && e.kind === 'tower'),
          },
        };
    }
}
