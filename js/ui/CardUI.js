// 手牌 UI：渲染 4 张手牌（占位色块 + 名称 + 费用），点击选中。依赖：AssetManifest。

import { AssetManifest } from '../config/AssetManifest.js';

export class CardUI {
  constructor(container, state, bus) {
    this.container = container;
    this.state = state;
    this.bus = bus;
    this.selectedInstanceId = null;
    this.bus.on('card:handChanged', ({ playerId }) => {
      if (playerId === 0) this.render();
    });
  }

  getSelectedInstanceId() { return this.selectedInstanceId; }

  render() {
    const player = this.state.getPlayer(0);
    const hand = player.hand;

    // 选中卡已被打出则清除选中
    if (!hand.some((c) => c.instanceId === this.selectedInstanceId)) {
      this.selectedInstanceId = null;
    }

    this.container.innerHTML = '';
    for (const card of hand) {
      const sprite = AssetManifest.sprites[card.def.art.sprite];
      const el = document.createElement('div');
      el.className = 'card';
      if (this.selectedInstanceId === card.instanceId) el.classList.add('selected');
      el.style.background = sprite ? sprite.fallbackColor : '#666';
      el.dataset.instanceId = card.instanceId;
      el.innerHTML =
        '<span class="card-name">' + card.def.name + '</span>' +
        '<span class="card-cost">' + card.cost + '</span>';
      el.addEventListener('click', () => {
        this.selectedInstanceId = card.instanceId;
        this.render();
      });
      this.container.appendChild(el);
    }
  }
}
