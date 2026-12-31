// 视口变换：世界坐标（逻辑）↔ 屏幕坐标（CSS 像素）。等比适配。依赖：无。

export class Camera {
  constructor(logicWidth, logicHeight) {
    this.logicWidth = logicWidth;
    this.logicHeight = logicHeight;
    this.x = 0;
    this.y = 0;
    this.zoom = 1;
  }

  fitTo(canvasWidth, canvasHeight) {
    this.zoom = Math.min(canvasWidth / this.logicWidth, canvasHeight /
this.logicHeight);
    this.x = (canvasWidth - this.logicWidth * this.zoom) / 2;
    this.y = (canvasHeight - this.logicHeight * this.zoom) / 2;
    return this;
  }

  toScreen(wx, wy) { return { x: this.x + wx * this.zoom, y: this.y + wy * this.zoom }; }
  toWorld(sx, sy) { return { x: (sx - this.x) / this.zoom, y: (sy - this.y) / this.zoom }; } }
