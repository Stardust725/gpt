// 全局参数：地图、塔位、河道、时长、圣水。纯数据，不含逻辑。依赖：无。

export const GameConfig = {
  logicWidth: 600,
  logicHeight: 900,

  laneCount: 2,
  laneCenters: [150, 450],          // 竖屏下左右两列的中心 x

  river: { y: 450, height: 24 },    // 河道横穿中部
  bridges: [                        // 两座桥，分列左右
    { x: 150, y: 450, w: 60, h: 24 },
    { x: 450, y: 450, w: 60, h: 24 },
  ],

  // 阵营：0 = 下方（玩家），1 = 上方（AI）。y 轴向下。
  towerPositions: {
    0: { king: { x: 300, y: 840 }, defenses: [{ x: 150, y: 720 }, { x: 450, y: 720 }] },
    1: { king: { x: 300, y: 60 },  defenses: [{ x: 150, y: 180 }, { x: 450, y: 180 }] },
  },

  matchTime: 180,
  overtime: 60,

  elixir: {
    max: 10,
    start: 5,
    regenPerSec: 0.35,
    doubleLastSec: 60,              // 常规时间最后 60 秒进入加速
    doubleMultiplier: 2,
  },

  deployMargin: { side: 40, back: 160 }, // 部署合法区边距
  deckSize: 8,
  handSize: 4,

  fixedTimestep: 1 / 60,
  maxFrameDelta: 0.25,
};
