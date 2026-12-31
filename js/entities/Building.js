// 建筑实体构造（加农炮等）。行为由 battle/* 驱动。依赖：无。

export function makeBuilding(state, def, owner, pos) {
  return {
     kind: 'building',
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
     lifetime: def.lifetime,
     path: null,
     facing: owner === 0 ? -1 : 1,
     radius: def.radius,
     tags: [...def.tags],
  };
}
