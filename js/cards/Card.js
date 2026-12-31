// 手牌实例：指向卡牌定义并缓存费用。运行时由 CardManager 创建，玩家/AI 各持一份手牌。依赖：无。

export class Card {
  constructor(instanceId, defId, def) {
    this.instanceId = instanceId;
    this.defId = defId;
    this.def = def;        // 来自 BalanceConfig.cards
    this.cost = def.cost;
  }

  get id() { return this.defId; }
  get name() { return this.def.name; }
}
