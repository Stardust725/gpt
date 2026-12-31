// 攻击与伤害：冷却、近战/远程攻击、范围伤害、建筑寿命衰减、法术施放。依赖：BalanceConfig。

import { BalanceConfig } from '../config/BalanceConfig.js';

const PROJECTILE_COLORS = {
  cannonball: '#5a6570',
  arrow: '#e8e0c0',
  bomb: '#e67e22',
};

export class CombatSystem {
  constructor(state, bus, factory) {
    this.state = state;
    this.bus = bus;
    this.factory = factory;
  }

  update(dt) {
    const state = this.state;

    // 建筑寿命衰减
    for (const e of state.entities.values()) {
      if (e.kind === 'building' && e.hp > 0) {
        e.lifetime -= dt;
        if (e.lifetime <= 0) this.applyDamage(e, e.hp, { owner: e.owner });
      }
    }

    // 攻击
    for (const e of state.entities.values()) {
      if (e.hp <= 0) continue;
      if (e.kind !== 'unit' && e.kind !== 'tower' && e.kind !== 'building') continue;
      if (state.elapsed < (e.stunUntil || 0)) continue;
      e.attackCooldown -= dt;
      const target = e.targetId ? state.getEntity(e.targetId) : null;
      if (!target || target.hp <= 0) { if (e.kind === 'unit') e.state = 'idle'; continue; }
      const d = Math.hypot(target.pos.x - e.pos.x, target.pos.y - e.pos.y) - target.radius;
      if (d > e.def.attackRange) { if (e.kind === 'unit') e.state = 'moving'; continue; }
      e.state = 'attacking';
      if (e.attackCooldown <= 0) {
        e.attackCooldown = e.def.attackSpeed;
        this._attack(e, target);
      }
    }
  }

  _attack(e, target) {
    const def = e.def;
    if (def.projectile) {
      // 远程：发射投射物，命中后结算伤害（含范围伤害）
      this.factory.createProjectile(e.owner, def.projectile.id, { ...e.pos }, { ...target.pos }, target.id, {
        damage: def.damage,
        hitType: def.hitType || 'single',
        aoeRadius: def.aoeRadius || 0,
        color: PROJECTILE_COLORS[def.projectile.id] || '#ccc',
      });
    } else if (def.hitType === 'aoe' || (e.tags && e.tags.includes('aoe'))) {
      // 近战范围伤害
      this.applyAoe(target.pos.x, target.pos.y, def.aoeRadius || 40, def.damage, e.owner);
    } else {
      // 近战单体伤害
      this.applyDamage(target, def.damage, { owner: e.owner });
    }
  }

  castSpell(spellDef, x, y, owner) {
    const state = this.state;
    this.applyAoe(x, y, spellDef.radius, spellDef.damage, owner);
    if (spellDef.effect === 'stun') this._stun(x, y, spellDef.radius, spellDef.duration);
    state.effects.push({
      type: spellDef.effect === 'stun' ? 'zap' : 'fireball',
      x, y, radius: spellDef.radius,
      color: spellDef.effect === 'stun' ? '#f1c40f' : '#e67e22',
      t: 0, duration: 0.35,
    });
  }

  applyAoe(x, y, radius, amount, owner) {
    for (const e of this.state.entities.values()) {
      if (e.hp <= 0 || e.owner === owner) continue;
      if (e.kind !== 'unit' && e.kind !== 'building') continue;   // 法术不打塔
      if (Math.hypot(e.pos.x - x, e.pos.y - y) <= radius) this.applyDamage(e, amount, { owner });
    }
  }

  applyDamage(target, amount, source) {
    target.hp -= amount;
    this.bus.emit('damage:dealt', { targetId: target.id, defId: target.defId, amount, hp: target.hp });
    if (target.hp <= 0) {
      target.hp = 0;
      target.state = 'dead';
      target.targetId = null;
      const evt = target.kind === 'tower' ? 'tower:destroyed'
        : target.kind === 'building' ? 'building:destroyed' : 'unit:died';
      this.bus.emit(evt, { entityId: target.id, defId: target.defId, owner: target.owner, pos: target.pos });
      if (target.kind !== 'tower') {
        this.state.effects.push({
          type: 'death', x: target.pos.x, y: target.pos.y,
          radius: target.radius || 12, color: '#9aa7b2', t: 0, duration: 0.25,
        });
      }
    }
  }

  _stun(x, y, radius, duration) {
    for (const e of this.state.entities.values()) {
      if (e.hp <= 0 || e.kind !== 'unit') continue;
      if (Math.hypot(e.pos.x - x, e.pos.y - y) <= radius) {
        e.stunUntil = this.state.elapsed + duration;
      }
    }
  }
}
