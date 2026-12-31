// Canvas 渲染层：只读 GameState 画图，绝不写战斗数据。依赖：GameConfig, AssetManifest。

import { GameConfig } from '../config/GameConfig.js';
import { AssetManifest } from '../config/AssetManifest.js';

export class Renderer {
  constructor(canvas, resources, camera) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resources = resources;
    this.camera = camera;
  }

    render(state) {
      const ctx = this.ctx;
      const dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width / dpr, this.canvas.height / dpr);

        this._drawBattlefield(ctx);
        for (const e of state.entities.values()) {
          if (e.hp <= 0) continue;
          if (e.kind === 'tower') this._drawTower(ctx, e);
          else if (e.kind === 'building') this._drawBuilding(ctx, e);
          else this._drawUnit(ctx, e);
        }
        this._drawProjectiles(ctx, state);
        this._drawEffects(ctx, state);
    }

  _drawBattlefield(ctx) {
    const { logicWidth, logicHeight, laneCenters, river, bridges } =
GameConfig;
    const z = this.camera.zoom;
    const tl = this.camera.toScreen(0, 0);

        ctx.fillStyle = '#2f5d3a';
        ctx.fillRect(tl.x, tl.y, logicWidth * z, logicHeight * z);

        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        for (const x of laneCenters) {
          const p = this.camera.toScreen(x - 80, 0);
          ctx.fillRect(p.x, tl.y, 160 * z, logicHeight * z);
        }




     const r = this.camera.toScreen(0, river.y);
     ctx.fillStyle = '#1f6f8b';
     ctx.fillRect(tl.x, r.y, logicWidth * z, river.height * z);

     for (const b of bridges) {
       const bp = this.camera.toScreen(b.x, b.y);
       ctx.fillStyle = '#8a6a3f';
       ctx.fillRect(bp.x, bp.y, b.w * z, b.h * z);
       ctx.strokeStyle = '#6b4e2a';
       ctx.lineWidth = 1;
       ctx.strokeRect(bp.x, bp.y, b.w * z, b.h * z);
     }
 }

 _drawTower(ctx, e) {
   this._drawEntity(ctx, e, AssetManifest.sprites[e.def.art.sprite]);
   this._drawHpBar(ctx, e);
 }

 _drawBuilding(ctx, e) {
   this._drawEntity(ctx, e, AssetManifest.sprites[e.def.art.sprite]);
   this._drawHpBar(ctx, e);
 }

  _drawUnit(ctx, e) {
    this._drawEntity(ctx, e, AssetManifest.sprites[e.def.art.sprite]);
    const z = this.camera.zoom;
    const p = this.camera.toScreen(e.pos.x, e.pos.y);
    ctx.strokeStyle = e.owner === 0 ? 'rgba(63,140,255,0.9)' :
'rgba(255,75,63,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, (e.radius || 14) * z + 3, 0, Math.PI * 2);
    ctx.stroke();
  }

 _drawEntity(ctx, e, sprite) {
   const z = this.camera.zoom;
   const p = this.camera.toScreen(e.pos.x, e.pos.y);
   const size = sprite.size * z;
   const img = sprite ? this.resources.getImage(sprite.path) : null;

     if (img) {
       ctx.drawImage(img, p.x - size / 2, p.y - size / 2, size, size);
       return;
     }
     ctx.fillStyle = sprite ? sprite.fallbackColor : '#888';
     ctx.strokeStyle = '#fff';
     ctx.lineWidth = 1;
     if (sprite && sprite.shape === 'circle') {
       ctx.beginPath();
       ctx.arc(p.x, p.y, size / 2, 0, Math.PI * 2);
       ctx.fill();
       ctx.stroke();
     } else {
       ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
       ctx.strokeRect(p.x - size / 2, p.y - size / 2, size, size);
     }
 }




  _drawHpBar(ctx, e) {
    const z = this.camera.zoom;
    const p = this.camera.toScreen(e.pos.x, e.pos.y);
    const w = 40 * z, h = 4 * z, y = p.y - 30 * z;
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = '#222';
    ctx.fillRect(p.x - w / 2, y, w, h);
    ctx.fillStyle = ratio > 0.5 ? '#3fd24b' : ratio > 0.25 ? '#e8b13f' :
'#e04b3f';
    ctx.fillRect(p.x - w / 2, y, w * ratio, h);
  }

    _drawProjectiles(ctx, state) {
      const z = this.camera.zoom;
      for (const p of state.projectiles.values()) {
        const sp = this.camera.toScreen(p.pos.x, p.pos.y);
        ctx.fillStyle = p.color || '#333';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, (p.radius || 5) * z, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawEffects(ctx, state) {
      const z = this.camera.zoom;
      for (const fx of state.effects) {
        const p = this.camera.toScreen(fx.x, fx.y);
        const k = fx.t / fx.duration;
        const r = fx.radius * z * (0.3 + 0.7 * Math.min(1, k * 1.5));
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = fx.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
}
