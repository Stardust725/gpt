// 纯数据状态容器：对局运行期的所有可变数据集中于此。依赖：GameConfig。

import { GameConfig } from '../config/GameConfig.js';

function createPlayer(id, side) {
  return {
    id,
    side,                       // 0 下（玩家），1 上（AI）
    elixir: GameConfig.elixir.start,
    elixirMax: GameConfig.elixir.max,
    deck: [],
    hand: [],
    nextQueue: [],
    kingTowerId: null,
    defenseTowerIds: [],
  };
}

export class GameState {
  constructor() {
    this.phase = 'loading';     // loading | ready | battle | overtime | ended
    this.elapsed = 0;
    this.timeLeft = GameConfig.matchTime;
    this.overtime = false;
    this.players = [createPlayer(0, 0), createPlayer(1, 1)];
    this.entities = new Map();
    this.projectiles = new Map();
    this.effects = [];
    this.winner = null;
    this.winReason = null;
    this._nextEntityId = 1;
    this._nextProjectileId = 1;
    this._nextCardInstanceId = 1;
  }

  // 重置整局状态（保留同一实例，子系统的引用不失效）
  reset() {
    this.phase = 'loading';
    this.elapsed = 0;
    this.timeLeft = GameConfig.matchTime;
    this.overtime = false;
    this.players = [createPlayer(0, 0), createPlayer(1, 1)];
    this.entities.clear();
    this.projectiles.clear();
    this.effects = [];
    this.winner = null;
    this.winReason = null;
    this._nextEntityId = 1;
    this._nextProjectileId = 1;
    this._nextCardInstanceId = 1;
  }

  nextEntityId() { return this._nextEntityId++; }
  nextProjectileId() { return this._nextProjectileId++; }
  nextCardInstanceId() { return this._nextCardInstanceId++; }

  addEntity(e) { e.id = 'e' + this.nextEntityId(); this.entities.set(e.id, e); return e; }
  addProjectile(p) { p.id = 'p' + this.nextProjectileId(); this.projectiles.set(p.id, p); return p; }

  getEntity(id) { return this.entities.get(id) || null; }
  getPlayer(id) { return this.players[id] || null; }
  getLivingEntities() { return [...this.entities.values()].filter((e) => e.hp > 0); }
}
