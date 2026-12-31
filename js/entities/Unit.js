// 单位实体构造（纯数据对象，不含行为逻辑）。行为由 battle/* 系统驱动。依赖：无。

export function makeUnit(state, def, owner, pos) {
  return {
    kind: 'unit',
    defId: def.id,
    def,                                  // BalanceConfig.units 中的定义
    owner,
    pos: { x: pos.x, y: pos.y },
    hp: def.hp,
    maxHp: def.hp,
    state: 'idle',                        // idle | moving | attacking | dead
    targetId: null,
    attackCooldown: 0,
    spawnTime: state.elapsed,
    path: null,
    facing: owner === 0 ? 1 : -1,
    radius: def.radius,
    tags: [...def.tags],
  };
}
