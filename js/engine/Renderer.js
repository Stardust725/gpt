// Canvas 渲染层：只读 GameState，按透视投影绘制，绝不写战斗数据。依赖：GameConfig, AssetManifest。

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

    this._drawArena(ctx);
    this._drawBattlefield(ctx);

    const alive = [...state.entities.values()]
      .filter((e) => e.hp > 0)
      .sort((a, b) => a.pos.y - b.pos.y);
    for (const e of alive) {
      if (e.kind === 'tower') this._drawTower(ctx, e);
      else if (e.kind === 'building') this._drawBuilding(ctx, e);
      else this._drawUnit(ctx, e);
    }

    this._drawProjectiles(ctx, state);
    this._drawEffects(ctx, state);
  }

  _drawArena(ctx) {
    const w = this.canvas.width / (window.devicePixelRatio || 1);
    const h = this.canvas.height / (window.devicePixelRatio || 1);
    ctx.fillStyle = '#0a1118';
    ctx.fillRect(0, 0, w, h);
  }

  _drawBattlefield(ctx) {
    const { logicWidth: W, logicHeight: H, laneCenters, river, bridges } = GameConfig;

    this._quad(ctx, 0, 0, W, H, '#2f5d3a');

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (const x of laneCenters) {
      this._quadPath(ctx, x - 80, 0, 160, H);
      ctx.fill();
    }

    ctx.fillStyle = '#1f6f8b';
    this._quadPath(ctx, 0, river.y, W, river.height);
    ctx.fill();

    for (const b of bridges) {
      ctx.fillStyle = '#8a6a3f';
      ctx.strokeStyle = '#6b4e2a';
      ctx.lineWidth = 1;
      this._quadPath(ctx, b.x, b.y, b.w, b.h);
      ctx.fill();
      ctx.stroke();
    }
  }

  _quadPath(ctx, wx, wy, ww, wh) {
    const c = this.camera;
    const tl = c.toScreen(wx, wy);
    const tr = c.toScreen(wx + ww, wy);
    const br = c.toScreen(wx + ww, wy + wh);
    const bl = c.toScreen(wx, wy + wh);
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
  }

  _quad(ctx, wx, wy, ww, wh, fill, stroke) {
    this._quadPath(ctx, wx, wy, ww, wh);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }

  _drawTower(ctx, e) {
    this._drawEntity(ctx, e, AssetManifest.sprites[e.def.art.sprite]);
    this._drawTowerHp(ctx, e);
  }

  _drawBuilding(ctx, e) {
    this._drawEntity(ctx, e, AssetManifest.sprites[e.def.art.sprite]);
    this._drawHpBar(ctx, e);
  }

  _drawUnit(ctx, e) {
    this._drawEntity(ctx, e, AssetManifest.sprites[e.def.art.sprite]);
    const p = this.camera.toScreen(e.pos.x, e.pos.y);
    const r = (e.radius || 14) * p.scale + 2;
    ctx.strokeStyle = e.owner === 0 ? 'rgba(63,140,255,0.9)' : 'rgba(255,75,63,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  _drawEntity(ctx, e, sprite) {
    const p = this.camera.toScreen(e.pos.x, e.pos.y);
    const size = sprite.size * p.scale;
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

  // 塔专用血条 + HP 数字（比建筑血条更宽、带数值）
  _drawTowerHp(ctx, e) {
    const p = this.camera.toScreen(e.pos.x, e.pos.y);
    const w = 64 * p.scale;
    const h = Math.max(4, 6 * p.scale);
    const y = p.y - 32 * p.scale;
    const ratio = Math.max(0, e.hp / e.maxHp);

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(p.x - w / 2, y, w, h);
    ctx.fillStyle = ratio > 0.5 ? '#3fd24b' : ratio > 0.25 ? '#e8b13f' : '#e04b3f';
    ctx.fillRect(p.x - w / 2, y, w * ratio, h);

    ctx.font = 'bold ' + Math.max(11, 13 * p.scale).toFixed(1) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff';
    ctx.fillText(String(Math.ceil(e.hp)), p.x, y - 3);
  }

  _drawHpBar(ctx, e) {
    const p = this.camera.toScreen(e.pos.x, e.pos.y);
    const w = 46 * p.scale, h = Math.max(3, 4 * p.scale);
    const y = p.y - 26 * p.scale;
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = '#222';
    ctx.fillRect(p.x - w / 2, y, w, h);
    ctx.fillStyle = ratio > 0.5 ? '#3fd24b' : ratio > 0.25 ? '#e8b13f' : '#e04b3f';
    ctx.fillRect(p.x - w / 2, y, w * ratio, h);
  }

  _drawProjectiles(ctx, state) {
    for (const p of state.projectiles.values()) {
      const s = this.camera.toScreen(p.pos.x, p.pos.y);
      ctx.fillStyle = p.color || '#333';
      ctx.beginPath();
      ctx.arc(s.x, s.y, (p.radius || 5) * s.scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawEffects(ctx, state) {
    for (const fx of state.effects) {
      const s = this.camera.toScreen(fx.x, fx.y);
      const k = fx.t / fx.duration;
      const r = fx.radius * s.scale * (0.3 + 0.7 * Math.min(1, k * 1.5));
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = fx.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}
