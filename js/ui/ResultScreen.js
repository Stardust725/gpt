// 结算屏：DOM 覆盖层，动态创建，显示胜负与再来一局。依赖：无。

export class ResultScreen {
  constructor(bus, onRestart) {
    this.bus = bus;
    this.onRestart = onRestart;
    this._build();



    this.bus.on('game:over', ({ winner, reason }) => this.show(winner,
reason));
  }

    _build() {
      this.el = document.createElement('div');
      this.el.className = 'result-overlay';
      this.el.innerHTML =
        '<div class="result-panel">' +
        '<h2 class="result-title"></h2>' +
        '<p class="result-reason"></p>' +
          '<button class="result-restart" type="button">再来一局</button>' +
          '</div>';
        this.titleEl = this.el.querySelector('.result-title');
        this.reasonEl = this.el.querySelector('.result-reason');
        this.restartBtn = this.el.querySelector('.result-restart');
        this.restartBtn.addEventListener('click', () => this.onRestart());
        document.body.appendChild(this.el);
    }

    show(winner, reason) {
        const titles = { 0: '你赢了', 1: '你输了', null: '平局' };
        const reasons = {
          kingDestroyed: '主塔被摧毁',
          timeout: '加时结束，按剩余塔血判定',
        };
        this.titleEl.textContent = titles[winner] ?? '对局结束';
        this.reasonEl.textContent = reasons[reason] ?? '';
        this.el.classList.add('visible');
    }

    hide() { this.el.classList.remove('visible'); }
}
