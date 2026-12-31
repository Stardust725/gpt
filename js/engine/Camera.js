// 视口与透视投影：把逻辑世界（600×900）投到屏幕上，形成《皇室战争》式倾斜视角。
// toScreen 返回 { x, y, scale }（scale 供实体按深度缩放）；toWorld 为精确逆变换（供点击命中）。
// 依赖：无。

export class Camera {
  constructor(logicWidth, logicHeight) {
    this.logicWidth = logicWidth;      // 600
    this.logicHeight = logicHeight;    // 900

    // 透视强度：远边相对近边的缩小比例。0 = 纯俯视；0.45 左右 = 明显倾斜的皇室视角。
    this.perspective = 0.45;
    this.margin = 0.03;                // 战场四周边距（占画布比例）

    this._recompute(800, 600);
  }

  // 依据画布尺寸（CSS 像素）重算投影参数：近边铺满宽度、垂直铺满高度
  fitTo(canvasWidth, canvasHeight) {
    this._recompute(canvasWidth, canvasHeight);
    return this;
  }

  _recompute(canvasW, canvasH) {
    const W = this.logicWidth, H = this.logicHeight;
    const P = this.perspective;
    const m = this.margin;

    this.cx = canvasW / 2;                            // 水平中心
    this.yNear = canvasH * (1 - m);                   // 近边（下方）屏幕 y
    this.yFar = canvasH * m;                          // 远边（上方）屏幕 y
    this.span = this.yNear - this.yFar;               // 战场屏幕总高
    this.baseScale = (canvasW * (1 - 2 * m)) / W;     // 近边每逻辑单位像素数
    this.F1 = 1 - P / 2;                              // ∫₀¹(1-Pu)du，垂直归一化常量
  }

  // 深度参数 u ∈ [0,1]：0 = 近（下方，玩家侧），1 = 远（上方，AI 侧）
  _uOf(wy) { return (this.logicHeight - wy) / this.logicHeight; }
  _scaleAt(u) { return 1 - this.perspective * u; }
  _screenYOf(u) {
    const F = u - (this.perspective / 2) * u * u;     // 透视累加，远侧更密
    return this.yNear - this.span * (F / this.F1);
  }

  // 世界 → 屏幕；返回的 scale 供实体按深度缩放尺寸（近大远小）
  toScreen(wx, wy) {
    const u = this._uOf(wy);
    const s = this._scaleAt(u);
    return {
      x: this.cx + (wx - this.logicWidth / 2) * this.baseScale * s,
      y: this._screenYOf(u),
      scale: this.baseScale * s,
    };
  }

  // 屏幕 → 世界（精确逆变换，供点击/触屏命中）
  toWorld(sx, sy) {
    const A = ((this.yNear - sy) / this.span) * this.F1;      // A = F(u) = u - (P/2)u²
    const P = this.perspective;
    const u = P > 0 ? (1 - Math.sqrt(Math.max(0, 1 - 2 * P * A))) / P : A;
    const s = this._scaleAt(u);
    return {
      x: this.logicWidth / 2 + (sx - this.cx) / (this.baseScale * s),
      y: this.logicHeight * (1 - u),
    };
  }
}
