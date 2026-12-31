// 移动：单位沿路径前进，或在追击目标时靠近；河道约束保证只能从桥过河。依赖：GameConfig, Pathfinding。

import { GameConfig } from '../config/GameConfig.js';
import { Pathfinding } from './Pathfinding.js';

export class MovementSystem {
  constructor(state) {
    this.state = state;
    this.pathfinding = new Pathfinding();
  }

    update(dt) {
      const state = this.state;
      for (const e of state.entities.values()) {
        if (e.hp <= 0 || e.kind !== 'unit') continue;
        if (state.elapsed < (e.stunUntil || 0)) { e.state = 'idle'; continue; }

      const target = e.targetId ? state.getEntity(e.targetId) : null;
      if (target && target.hp > 0) {
        const d = Math.hypot(target.pos.x - e.pos.x, target.pos.y - e.pos.y) - target.radius;
        if (d <= e.def.attackRange) { e.state = 'attacking'; continue; }
        e.state = 'moving';
        this._moveToward(e, target.pos.x, target.pos.y, dt);
      } else {
        e.state = 'moving';
        this._followPath(e, dt);
      }



        }
    }

  _followPath(e, dt) {
    if (!e.path || e.path.length === 0) {
      e.path = this.pathfinding.buildPath(e);
    }
    const wp = e.path[0];
    if (!wp) return;
    if (Math.hypot(wp.x - e.pos.x, wp.y - e.pos.y) < 6) { e.path.shift();
return; }
    this._moveToward(e, wp.x, wp.y, dt);
  }

    _moveToward(e, tx, ty, dt) {
      const speed = e.def.moveSpeed;
      const dx = tx - e.pos.x, dy = ty - e.pos.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;
      const step = Math.min(speed * dt, dist);
      let nx = e.pos.x + (dx / dist) * step;
      let ny = e.pos.y + (dy / dist) * step;

    const river = GameConfig.river;
    const top = river.y - river.height / 2;
    const bottom = river.y + river.height / 2;
    const inBand = (y) => y > top && y < bottom;
    const crossing = (a, b) => (a <= top && b > top) || (a >= bottom && b < bottom);

        if ((inBand(ny) || crossing(e.pos.y, ny)) && !this._canCrossAt(nx)) {
          const bridge = this._nearestBridge(nx);
          ny = e.pos.y <= top ? top : (e.pos.y >= bottom ? bottom : ny);
          nx = e.pos.x + Math.sign(bridge.x - e.pos.x) * step;
        }
        e.pos.x = nx;
        e.pos.y = ny;
        e.facing = (ty - e.pos.y) >= 0 ? 1 : -1;
    }

  _canCrossAt(x) {
    return GameConfig.bridges.some((b) => x >= b.x - b.w / 2 && x <= b.x + b.w / 2);
  }

    _nearestBridge(x) {
      return GameConfig.bridges.reduce(
         (best, b) => Math.abs(b.x - x) < Math.abs(best.x - x) ? b : best,
         GameConfig.bridges[0]
      );
    }
}
