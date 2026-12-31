// 逻辑 sprite key → 资源路径 + 占位图形参数。换美术只改这里。依赖：无。

export const AssetManifest = {
  basePath: 'assets/',
  sprites: {
    kingTower:    { path: 'towers/king.png',    fallbackColor: '#3b5f8a', shape: 'square', size: 64 },
    defenseTower: { path: 'towers/defense.png', fallbackColor: '#5a6f82', shape: 'square', size: 52 },

    knight:  { path: 'units/knight.png',  fallbackColor: '#4a90d9', shape: 'circle', size: 28 },
    archers: { path: 'units/archers.png', fallbackColor: '#8e44ad', shape: 'circle', size: 26 },
    giant:   { path: 'units/giant.png',   fallbackColor: '#c0392b', shape: 'circle', size: 40 },
    goblin:  { path: 'units/goblin.png',  fallbackColor: '#27ae60', shape: 'circle', size: 22 },
    bomber:  { path: 'units/bomber.png',  fallbackColor: '#d35400', shape: 'circle', size: 24 },

    cardKnight:  { path: 'cards/knight.png',  fallbackColor: '#4a90d9', shape: 'square', size: 64 },
    cardArchers: { path: 'cards/archers.png', fallbackColor: '#8e44ad', shape: 'square', size: 64 },
    cardGiant:   { path: 'cards/giant.png',   fallbackColor: '#c0392b', shape: 'square', size: 64 },
    cardGoblin:  { path: 'cards/goblin.png',  fallbackColor: '#27ae60', shape: 'square', size: 64 },
    cardBomber:  { path: 'cards/bomber.png',  fallbackColor: '#d35400', shape: 'square', size: 64 },
    cardFireball:{ path: 'cards/fireball.png',fallbackColor: '#e67e22', shape: 'square', size: 64 },
    cardZap:     { path: 'cards/zap.png',     fallbackColor: '#f1c40f', shape: 'square', size: 64 },
    cardCannon:  { path: 'cards/cannon.png',  fallbackColor: '#7f8c8d', shape: 'square', size: 64 },

    buildingCannon: { path: 'buildings/cannon.png', fallbackColor: '#7f8c8d', shape: 'square', size: 40 },
    spellFireball:  { path: 'effects/fireball.png', fallbackColor: '#e67e22', shape: 'circle', size: 60 },
    spellZap:       { path: 'effects/zap.png',      fallbackColor: '#f1c40f', shape: 'circle', size: 60 },
  },
};
