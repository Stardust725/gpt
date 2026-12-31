// 卡组与手牌：初始化卡组、补满手牌、出牌后的轮换队列。依赖：GameConfig, cardDatabase, Card。

import { GameConfig } from '../config/GameConfig.js';
import { cardDatabase } from './CardDatabase.js';
import { Card } from './Card.js';

export class CardManager {
  constructor(state, bus, nextIdFn) {
    this.state = state;
    this.bus = bus;
    this.nextId = nextIdFn;
    this.handSize = GameConfig.handSize;
    this.deckSize = GameConfig.deckSize;
  }

  initDeck(player) {
    player.deck = cardDatabase.getStarterDeck();
    player.hand = [];
    player.nextQueue = [];
    for (let i = 0; i < this.handSize; i++)
player.hand.push(this._makeCard(player.deck[i]));
    for (let i = this.handSize; i < player.deck.length; i++)
player.nextQueue.push(player.deck[i]);
    this.bus.emit('card:handChanged', { playerId: player.id });
  }

    getCardInstance(player, instanceId) {
      return player.hand.find((c) => c.instanceId === instanceId) || null;
    }

    useCard(player, instanceId) {
      const idx = player.hand.findIndex((c) => c.instanceId === instanceId);
      if (idx < 0) return { ok: false, reason: 'notInHand' };
      const card = player.hand[idx];
      player.hand.splice(idx, 1);
      player.nextQueue.push(card.defId);
      const nextDefId = player.nextQueue.shift();
      if (nextDefId != null) player.hand.push(this._makeCard(nextDefId));
      this.bus.emit('card:handChanged', { playerId: player.id, used: card });
      this.bus.emit('card:used', { playerId: player.id, cardDefId: card.defId });
      return { ok: true, card };
    }

    tick() {
      for (const player of this.state.players) {
        while (player.hand.length < this.handSize && player.nextQueue.length > 0) {



                player.hand.push(this._makeCard(player.nextQueue.shift()));
            }
        }
    }

    _makeCard(defId) {
      return new Card(this.nextId(), defId, cardDatabase.getCardDef(defId));
    }
}
