// 部署系统：玩家与 AI 唯一的合法出牌入口。校验圣水/手牌/落点/占用 → 扣费 → 出牌 → 造实体/施法。
// 依赖：GameConfig, BalanceConfig。

import { GameConfig } from '../config/GameConfig.js';
import { BalanceConfig } from '../config/BalanceConfig.js';

export class DeploymentSystem {
  constructor(state, bus, cardManager, elixirSystem, factory, combat) {
    this.state = state;
    this.bus = bus;
    this.cardManager = cardManager;
    this.elixirSystem = elixirSystem;
    this.factory = factory;
    this.combat = combat;
    this.commandQueue = [];
  }

  enqueueCommand(command) { this.commandQueue.push(command); }

  processCommands() {
    const cmds = this.commandQueue;
    this.commandQueue = [];
    for (const cmd of cmds) this.execute(cmd);
  }

  execute(command) {
    if (command.type !== 'deploy') return { ok: false, reason: 'badType' };
    const player = this.state.getPlayer(command.playerId);
    if (!player) return { ok: false, reason: 'noPlayer' };
    const card = this.cardManager.getCardInstance(player, command.cardInstanceId);
    if (!card) return { ok: false, reason: 'notInHand' };
    if (!this.elixirSystem.canAfford(player, card.cost)) return { ok: false, reason: 'noElixir' };

    const zone = this._checkZone(player, card.def.category, command.x, command.y);
    if (!zone.ok) return zone;

    if (card.def.category !== 'spell') {
      const clearance = this._clearance(card.def);
      const col = this._checkCollision(command.x, command.y, clearance);
      if (!col.ok) return col;
    }

    this.elixirSystem.spend(player, card.cost);
    this.cardManager.useCard(player, card.instanceId);

    const payloadId = card.def.payloadId;
    if (card.def.category === 'unit') {
      const unit = this.factory.createUnit(player.id, payloadId, { x: command.x, y: command.y });
      this.bus.emit('unit:spawned', { playerId: player.id, defId: unit.defId, entityId: unit.id });
    } else if (card.def.category === 'building') {
      const b = this.factory.createBuilding(player.id, payloadId, { x: command.x, y: command.y });
      this.bus.emit('building:placed', { playerId: player.id, defId: b.defId, entityId: b.id });
    } else if (card.def.category === 'spell') {
      const spellDef = BalanceConfig.spells[payloadId];
      this.combat.castSpell(spellDef, command.x, command.y, player.id);
      this.bus.emit('spell:cast', { playerId: player.id, defId: payloadId, x: command.x, y: command.y });
    }
    return { ok: true, card };
  }

  _checkZone(player, category, x, y) {
    const m = GameConfig.deployMargin;
    const W = GameConfig.logicWidth;
    const H = GameConfig.logicHeight;
    if (category === 'spell') {
      if (x < m.side || x > W - m.side || y < 20 || y > H - 20) return { ok: false, reason: 'outOfBounds' };
      return { ok: true };
    }
    // 己方半场：side 0（玩家，下方）= 河道中线以下；side 1（AI，上方）= 河道中线以上
    const riverMid = GameConfig.river.y;
    if (player.side === 0 && y < riverMid) return { ok: false, reason: 'outOfZone' };
    if (player.side === 1 && y > riverMid) return { ok: false, reason: 'outOfZone' };
    if (x < m.side || x > W - m.side) return { ok: false, reason: 'outOfZone' };
    return { ok: true };
  }

  _clearance(cardDef) {
    if (cardDef.category === 'building') {
      const b = BalanceConfig.buildings[cardDef.payloadId];
      return (b ? b.radius : 24) + 8;
    }
    const u = BalanceConfig.units[cardDef.payloadId];
    return (u ? u.radius : 14) + 8;
  }

  _checkCollision(x, y, clearance) {
    for (const e of this.state.entities.values()) {
      if (e.hp <= 0 || e.kind !== 'tower') continue;
      const r = (e.radius || 20) + clearance;
      if (Math.hypot(e.pos.x - x, e.pos.y - y) < r) return { ok: false, reason: 'occupied' };
    }
    return { ok: true };
  }
}
