// 投射物：追踪目标、飞行、命中结算（单体或范围）。依赖：无（伤害结算复用 CombatSystem）。

export class ProjectileSystem {
  constructor(state, bus, combat) {
    this.state = state;
    this.bus = bus;
    this.combat = combat;
  }

  update(dt) {
    const state = this.state;
    for (const p of state.projectiles.values()) {
      const target = p.targetId ? state.getEntity(p.targetId) : null;
      if (target && target.hp > 0) { p.to.x = target.pos.x; p.to.y =
target.pos.y; }
      const dx = p.to.x - p.pos.x, dy = p.to.y - p.pos.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (dist <= step || dist < 0.5) {
        this._onHit(p, target);
        p.dead = true;
      } else {
        p.pos.x += (dx / dist) * step;
        p.pos.y += (dy / dist) * step;
      }
    }
    for (const [id, p] of state.projectiles) if (p.dead)
state.projectiles.delete(id);
  }

    _onHit(p, target) {
      const state = this.state;
      if (p.hitType === 'aoe') {
        this.combat.applyAoe(p.to.x, p.to.y, p.aoeRadius, p.damage, p.owner);
      } else if (target && target.hp > 0) {
        this.combat.applyDamage(target, p.damage, { owner: p.owner });
      }
      state.effects.push({
        type: 'boom', x: p.to.x, y: p.to.y,
        radius: p.aoeRadius || 14, color: p.color, t: 0, duration: 0.2,
      });
    }
}
