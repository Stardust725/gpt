// 唯一造实体入口：统一从 BalanceConfig 取定义并注入配置，返回已加入 GameState 的实体。 // 依赖：BalanceConfig, makeUnit, makeTower, makeBuilding, makeProjectile。

import { BalanceConfig } from '../config/BalanceConfig.js';
import { makeUnit } from './Unit.js';
import { makeTower } from './Tower.js';
import { makeBuilding } from './Building.js';
import { makeProjectile } from './Projectile.js';

export class EntityFactory {
  constructor(state) { this.state = state; }

  createUnit(owner, defId, pos) {
    const def = BalanceConfig.units[defId];
      if (!def) throw new Error('未知单位定义: ' + defId);
      return this.state.addEntity(makeUnit(this.state, def, owner, pos));
  }

  createTower(owner, defId, pos) {
    const def = BalanceConfig.towers[defId];
      if (!def) throw new Error('未知塔定义: ' + defId);
      return this.state.addEntity(makeTower(this.state, def, owner, pos));
  }

  createBuilding(owner, defId, pos) {
    const def = BalanceConfig.buildings[defId];
      if (!def) throw new Error('未知建筑定义: ' + defId);
      return this.state.addEntity(makeBuilding(this.state, def, owner, pos));
  }




    createProjectile(owner, projectileDefId, from, to, targetId, payload) {
      const def = BalanceConfig.projectiles[projectileDefId];
    if (!def) throw new Error('未知投射物定义: ' + projectileDefId);
    return this.state.addProjectile(makeProjectile(def, owner, from, to,
targetId, payload));
  }
}
