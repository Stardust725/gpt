// 塔实体构造（防御塔/主塔共用）。依赖：无。

export function makeTower(state, def, owner, pos) {
  return {
    kind: 'tower',
    defId: def.id,
    def,
    owner,
    pos: { x: pos.x, y: pos.y },
    hp: def.hp,
    maxHp: def.hp,
    state: 'idle',
    targetId: null,
    attackCooldown: 0,
    spawnTime: state.elapsed,
    path: null,
    facing: owner === 0 ? -1 : 1,     // 朝向敌方
    radius: def.radius,               // 物理半径（供距离与索敌使用，区别于 attackRange）
    tags: [...def.tags],
  };
}
