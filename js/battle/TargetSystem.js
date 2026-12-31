// 目标选择：为每个可攻击实体挑选射程内最近的敌方目标。塔/建筑只打单位，单位可打任意敌方。依赖：SpatialGrid。

import { SpatialGrid } from './SpatialGrid.js';

export class TargetSystem {
  constructor(state) {
    this.state = state;
    this.grid = new SpatialGrid(60);
  }

  update() {
    const state = this.state;
    const alive = [];
    for (const e of state.entities.values()) if (e.hp > 0) alive.push(e);

    this.grid.clear();
    for (const e of alive) this.grid.insert(e);

    for (const e of alive) {
      if (e.kind !== 'unit' && e.kind !== 'tower' && e.kind !== 'building') continue;
      const cur = e.targetId ? state.getEntity(e.targetId) : null;
      if (this._isValid(e, cur)) continue;      // 目标仍有效且仍在射程内，保持
      const t = this._find(e);
      e.targetId = t ? t.id : null;
    }
  }

  _isValid(e, t) {
    if (!t || t.hp <= 0 || t.owner === e.owner) return false;
    if (!this._canTarget(e, t)) return false;
    return this._dist(e, t) <= e.def.attackRange;
  }

  _find(e) {
    const ids = [];
    this.grid.query(e.pos.x, e.pos.y, e.def.attackRange + 64, ids);
    let best = null, bestD = Infinity;
    for (const id of ids) {
      const t = this.state.getEntity(id);
      if (!t || t.id === e.id || t.owner === e.owner || t.hp <= 0) continue;
      if (!this._canTarget(e, t)) continue;
      const d = this._dist(e, t);
      if (d <= e.def.attackRange && d < bestD) { best = t; bestD = d; }
    }
    return best;
  }

  // 塔/建筑只打单位；单位可打任意敌方实体；地面/空中克制在此过滤
  _canTarget(e, t) {
    const targetType = e.def.targetType || 'both';
    const isAir = t.tags && t.tags.includes('air');
    if (targetType === 'ground' && isAir) return false;
    if (targetType === 'air' && !isAir) return false;
    if ((e.kind === 'tower' || e.kind === 'building') && t.kind !== 'unit') return false;
    return true;
  }

  _dist(e, t) {
    return Math.hypot(t.pos.x - e.pos.x, t.pos.y - e.pos.y) - t.radius;
  }
}
