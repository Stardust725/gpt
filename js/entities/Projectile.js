// 投射物实体构造（纯数据对象）。依赖：无。

export function makeProjectile(def, owner, from, to, targetId, payload) {
  return {
     kind: 'projectile',
     defId: def.id,
     owner,
     pos: { x: from.x, y: from.y },
     from: { ...from },
     to: { ...to },
     targetId,
     speed: def.speed,
     radius: def.radius,
     damage: payload.damage,
     hitType: payload.hitType || 'single',
     aoeRadius: payload.aoeRadius || 0,
     color: payload.color || '#333',
     dead: false,
  };
}
