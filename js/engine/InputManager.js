// 输入：采集指针点击，屏幕坐标 → 世界坐标，产出"部署命令"交给 DeploymentSystem。
// 依赖：无（camera 与回调由外部注入）。

export class InputManager {
  constructor({ canvas, camera, getSelected, onCommand }) {
    this.canvas = canvas;
    this.camera = camera;
    this.getSelected = getSelected;    // () => 当前选中的卡牌 instanceId | null
    this.onCommand = onCommand;        // (command) => void
    this._onPointer = this._onPointer.bind(this);
    canvas.addEventListener('pointerdown', this._onPointer);
  }

  _onPointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const world = this.camera.toWorld(sx, sy);
    const instanceId = this.getSelected();
    if (instanceId == null) return;    // 未选卡则忽略点击
    this.onCommand({
      type: 'deploy',
      playerId: 0,                     // 玩家固定 side 0
      cardInstanceId: instanceId,
      x: world.x,
      y: world.y,
    });
  }
}
