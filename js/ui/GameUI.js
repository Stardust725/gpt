// HUD：圣水条 + 倒计时（含加时标识）。依赖：无。

export class GameUI {
  constructor(state, bus) {
    this.state = state;
    this.bus = bus;
    this.elixirFill = document.getElementById('elixir-fill');
    this.elixirValue = document.getElementById('elixir-value');
    this.timerEl = document.getElementById('timer');

        this.bus.on('elixir:changed', () => this._renderElixir());
        this.bus.on('game:phase', () => this.render());
        this.bus.on('game:over', () => this._renderTimer());
        setInterval(() => this._renderTimer(), 100);
    }

    render() { this._renderElixir(); this._renderTimer(); }

    _renderElixir() {
      const player = this.state.getPlayer(0);
      const ratio = player.elixir / player.elixirMax;
      this.elixirFill.style.width = (ratio * 100).toFixed(1) + '%';
      this.elixirValue.textContent = Math.floor(player.elixir).toString();
    }

    _renderTimer() {
      const state = this.state;
      const t = Math.max(0, Math.ceil(state.timeLeft));
      const m = Math.floor(t / 60);
      const s = t % 60;
      this.timerEl.textContent =
         (state.overtime ? '加时 ' : '') + m + ':' + String(s).padStart(2, '0');
    }
}
