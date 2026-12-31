// 固定步长主循环：requestAnimationFrame + 累加器，update 与 render 分离。依赖：无。

export class GameLoop {
  constructor({ update, render, fixedTimestep = 1 / 60, maxDelta = 0.25 }) {
    this.update = update;
    this.render = render;
    this.fixedTimestep = fixedTimestep;
    this.maxDelta = maxDelta;
    this.accumulator = 0;
    this.lastTime = 0;
    this.running = false;
    this._rafId = null;
    this._tick = this._tick.bind(this);
  }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      this._rafId = requestAnimationFrame(this._tick);
    }

    stop() {
      this.running = false;
      if (this._rafId != null) cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    _tick(now) {
      if (!this.running) return;
      let delta = (now - this.lastTime) / 1000;
      this.lastTime = now;



        if (delta > this.maxDelta) delta = this.maxDelta;
        this.accumulator += delta;
        while (this.accumulator >= this.fixedTimestep) {
          this.update(this.fixedTimestep);
          this.accumulator -= this.fixedTimestep;
        }
        this.render();
        this._rafId = requestAnimationFrame(this._tick);
    }
}
