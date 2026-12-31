// 寻路：为刚生成的单位规划过河路径（同岸直线 → 最近桥 → 对岸 → 敌方主塔）。 // 依赖：GameConfig。

import { GameConfig } from '../config/GameConfig.js';

export class Pathfinding {
  buildPath(unit) {
    const lane = this._nearestLane(unit.pos.x);
    const bridge = GameConfig.bridges[lane];
    const river = GameConfig.river;
    const enemySide = unit.owner === 0 ? 1 : 0;
    const enemyKing = GameConfig.towerPositions[enemySide].king;
    const ownEdge = unit.owner === 0 ? river.y - river.height / 2 : river.y + river.height / 2;
    const enemyEdge = unit.owner === 0 ? river.y + river.height / 2 : river.y - river.height / 2;
    return [
       { x: bridge.x, y: ownEdge },
       { x: bridge.x, y: enemyEdge },
       { x: enemyKing.x, y: enemyKing.y },
    ];
  }

    _nearestLane(x) {
      const [a, b] = GameConfig.laneCenters;
      return Math.abs(x - a) <= Math.abs(x - b) ? 0 : 1;
    }
}
