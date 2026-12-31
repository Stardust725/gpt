// 全局参数：地图、塔位、河道、时长、圣水。纯数据，不含逻辑。依赖：无。

export const GameConfig = {
  logicWidth: 900,
  logicHeight: 600,

  laneCount: 2,
  laneCenters: [220, 680],

  river: { y: 300, height: 24 },
  bridges: [
     { x: 270, y: 300, w: 60, h: 24 },
     { x: 630, y: 300, w: 60, h: 24 },
  ],

  towerPositions: {
     0: { king: { x: 450, y: 540 }, defenses: [{ x: 270, y: 430 }, { x: 630, y: 430 }] },
     1: { king: { x: 450, y: 60 }, defenses: [{ x: 270, y: 170 }, { x: 630, y: 170 }] },
  },

  matchTime: 180,
  overtime: 60,

  elixir: {
     max: 10,
     start: 5,
     regenPerSec: 0.35,
     doubleLastSec: 60,
     doubleMultiplier: 2,
  },

  deployMargin: { side: 40, back: 140 },
  deckSize: 8,
  handSize: 4,

  fixedTimestep: 1 / 60,



  maxFrameDelta: 0.25,
};
