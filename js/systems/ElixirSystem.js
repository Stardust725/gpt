// 圣水：自动恢复、上限、末段加速（双倍）。依赖：GameConfig。

import { GameConfig } from '../config/GameConfig.js';

export class ElixirSystem {
  constructor(state, bus) {
    this.state = state;
    this.bus = bus;
  }



  update(dt) {
    const cfg = GameConfig.elixir;
    const rate = cfg.regenPerSec * (this._isDoublePhase() ?
cfg.doubleMultiplier : 1);
    for (const player of this.state.players) {
      const before = player.elixir;
      player.elixir = Math.min(player.elixirMax, player.elixir + rate * dt);
      if (Math.floor(player.elixir) !== Math.floor(before)) {
        this.bus.emit('elixir:changed', { playerId: player.id, elixir:
player.elixir });
      }
    }
  }

    canAfford(player, amount) { return player.elixir >= amount; }

  spend(player, amount) {
    if (player.elixir < amount) return false;
    player.elixir -= amount;
    this.bus.emit('elixir:changed', { playerId: player.id, elixir:
player.elixir });
    return true;
  }

    _isDoublePhase() {
      return this.state.phase === 'battle' &&
        this.state.timeLeft <= GameConfig.elixir.doubleLastSec;
    }
}
