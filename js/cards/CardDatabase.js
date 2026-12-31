// 卡牌定义注册表：唯一的"读卡入口"，数据本体在 BalanceConfig.cards。
// 新增卡牌只改 BalanceConfig，本文件与 CardManager 均无需改动。依赖：BalanceConfig。

import { BalanceConfig } from '../config/BalanceConfig.js';

class CardDatabase {
  constructor() {
    this._byId = new Map();
    for (const card of Object.values(BalanceConfig.cards)) {
      this._byId.set(card.id, card);
    }
  }

  getCardDef(id) { return this._byId.get(id) || null; }
  getAllCardDefs() { return [...this._byId.values()]; }
  getStarterDeck() { return [...BalanceConfig.starterDeck]; }
}

export const cardDatabase = new CardDatabase();
