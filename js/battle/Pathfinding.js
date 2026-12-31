// 寻路：同岸直线 → 最近桥 → 对岸 → 该路敌方公主塔 → 敌方国王塔。
// 依赖：GameConfig。

import { GameConfig } from '../config/GameConfig.js';

export class Pathfinding {
  buildPath(unit) {
    const lane = this._nearestLane(unit.pos.x);
    const bridge = GameConfig.bridges[lane];
    const river = GameConfig.river;
    const enemySide = unit.owner === 0 ? 1 : 0;
    const enemy = GameConfig.towerPositions[enemySide];
    const enemyKing = enemy.king;
    const enemyDefense = enemy.defenses[lane];   // 该路的敌方公主塔
    const ownEdge = unit.owner === 0 ? river.y - river.height / 2 : river.y + river.height / 2;
    const enemyEdge = unit.owner === 0 ? river.y + river.height / 2 : river.y - river.height / 2;
    return [
      { x: bridge.x, y: ownEdge },
      { x: bridge.x, y: enemyEdge },
      { x: enemyDefense.x, y: enemyDefense.y },  // 先拆该路公主塔
      { x: enemyKing.x, y: enemyKing.y },
    ];
  }

  _nearestLane(x) {
    const [a, b] = GameConfig.laneCenters;
    return Math.abs(x - a) <= Math.abs(x - b) ? 0 : 1;
  }
}
