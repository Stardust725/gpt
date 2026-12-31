// AI 决策核心：评估局面 → 选卡 → 选落点。返回决策或 null。依赖：GameConfig。

import { GameConfig } from '../config/GameConfig.js';

const LANES = GameConfig.laneCenters;                 // [150, 450]
const W = GameConfig.logicWidth;                      // 600
const H = GameConfig.logicHeight;                     // 900
const MARGIN = GameConfig.deployMargin.side;          // 40
const BACK = GameConfig.deployMargin.back;            // 160

const DEFENSE_THRESHOLD = 70;
const COUNTERS = {
  giant: 'goblin',
  knight: 'archers',
  archers: 'bomber',
  goblin: 'bomber',
  bomber: 'archers',
};

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function rand(a, b) { return a + Math.random() * (b - a); }
function nearestLane(x) { return Math.abs(x - LANES[0]) <= Math.abs(x - LANES[1]) ? 0 : 1; }
function threatScore(u) { return u.def.damage + u.def.hp * 0.02; }

function assessThreat(enemyUnits) {
  const perLane = [0, 0];
  for (const u of enemyUnits) perLane[nearestLane(u.pos.x)] += threatScore(u);
  return { perLane, mainLane: perLane[0] >= perLane[1] ? 0 : 1, total: perLane[0] + perLane[1] };
}

function biggestThreat(units) {
  let best = null, bestScore = -1;
  for (const u of units) {
    const s = threatScore(u);
    if (s > bestScore) { best = u; bestScore = s; }
  }
  return best;
}

function attackLane(snap) {
  if (snap.mine.units.length === 0) return Math.random() < 0.5 ? 0 : 1;
  const per = [0, 0];
  for (const u of snap.mine.units) per[nearestLane(u.pos.x)]++;
  return per[0] >= per[1] ? 0 : 1;
}

export const AIStrategy = {
  decide(snap, diff) {
    const hand = snap.me.hand;
    if (!hand || hand.length === 0) return null;
    const afford = hand.filter((c) => c.def.cost <= snap.me.elixir - diff.elixirReserve);
    if (afford.length === 0) return null;

    const threat = assessThreat(snap.enemy.units);
    const defend = threat.total > DEFENSE_THRESHOLD && snap.enemy.units.length > 0;
    const card = pickCard(afford, snap, threat, defend, diff);
    if (!card) return null;
    const pos = choosePosition(card, snap, threat, defend);
    return { cardInstanceId: card.instanceId, x: pos.x, y: pos.y };
  },
};

function pickCard(afford, snap, threat, defend, diff) {
  if (Math.random() < diff.cardPickNoise) return randomPick(afford);

  if (defend) {
    const biggest = biggestThreat(snap.enemy.units);
    const counterId = biggest ? COUNTERS[biggest.defId] : null;
    if (counterId) {
      const counter = afford.find((c) => c.def.payloadId === counterId);
      if (counter) return counter;
    }
    if (snap.enemy.units.length >= 2) {
      const aoe = afford.find(
        (c) => c.def.payloadId === 'bomber' || c.def.payloadId === 'fireball' || c.def.payloadId === 'zap'
      );
      if (aoe) return aoe;
    }
    return cheapest(afford);
  }

  const tank = afford.find((c) => c.def.payloadId === 'giant');
  if (tank) return tank;
  const units = afford.filter((c) => c.def.category === 'unit');
  if (units.length > 0) return units[Math.floor(Math.random() * units.length)];
  const building = afford.find((c) => c.def.category === 'building');
  if (building && snap.mine.units.length > 0) return building;
  return cheapest(afford);
}

function choosePosition(card, snap, threat, defend) {
  const cat = card.def.category;
  if (cat === 'spell') return spellTarget(card, snap);
  const lane = defend ? threat.mainLane : attackLane(snap);
  const x = clamp(LANES[lane] + rand(-60, 60), MARGIN, W - MARGIN);
  // AI 在上方（side 1），部署合法区为 y <= BACK（顶部 160px）
  const y = cat === 'unit' ? rand(60, 140) : rand(70, 130);
  return { x, y };
}

function spellTarget(card, snap) {
  const enemies = snap.enemy.units;
  if (enemies.length > 0) {
    const t = biggestThreat(enemies);
    return {
      x: clamp(t.pos.x + rand(-30, 30), MARGIN, W - MARGIN),
      y: clamp(t.pos.y, MARGIN, H - MARGIN),
    };
  }
  const lane = attackLane(snap);
  const defense = snap.enemy.towers.find(
    (tw) => tw.defId === 'defense' && Math.abs(tw.pos.x - LANES[lane]) < 100
  );
  if (defense) return { x: defense.pos.x, y: defense.pos.y };
  const king = snap.enemy.towers.find((tw) => tw.defId === 'king');
  return { x: king ? king.pos.x : W / 2, y: king ? king.pos.y : H / 2 };
}

function randomPick(list) { return list[Math.floor(Math.random() * list.length)]; }
function cheapest(list) { return list.reduce((a, b) => (a.def.cost <= b.def.cost ? a : b)); }
