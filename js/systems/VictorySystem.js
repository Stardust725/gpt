// 胜负判定：主塔摧毁判负、常规时间结束进加时、加时结束按剩余塔血判定。依赖：GameConfig。

import { GameConfig } from '../config/GameConfig.js';

export class VictorySystem {
  constructor(state, bus) {
    this.state = state;
    this.bus = bus;
  }

  update() {
    const state = this.state;
    if (state.phase !== 'battle' && state.phase !== 'overtime') return null;

      const kingDown = this._kingDestroyed();
      if (kingDown !== null) return kingDown;

      if (state.phase === 'battle' && state.timeLeft <= 0) {
        state.phase = 'overtime';
        state.overtime = true;
        state.timeLeft = GameConfig.overtime;
        this.bus.emit('game:phase', { phase: 'overtime' });
        return null;
      }

      if (state.phase === 'overtime' && state.timeLeft <= 0) {
        return this._judgeByTowerHealth();
      }

      return null;
  }

  _kingDestroyed() {



         for (const player of this.state.players) {
           const king = this.state.getEntity(player.kingTowerId);
           if (king && king.hp <= 0) {
             return { winner: 1 - player.id, reason: 'kingDestroyed' };
           }
         }
         return null;
     }

     _judgeByTowerHealth() {
       const hp = (player) => {
          let total = 0;
          const ids = [player.kingTowerId, ...player.defenseTowerIds];
          for (const id of ids) {
            const t = this.state.getEntity(id);
            if (t) total += Math.max(0, t.hp);
          }
          return total;
       };
       const hp0 = hp(this.state.players[0]);
       const hp1 = hp(this.state.players[1]);
       if (hp0 === hp1) return { winner: null, reason: 'timeout' };
       return { winner: hp0 > hp1 ? 0 : 1, reason: 'timeout' };
     }
 }
