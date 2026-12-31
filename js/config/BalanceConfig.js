// 所有单位/塔/建筑/法术/卡牌数值。纯数据，改数值不改逻辑。依赖：无。

export const BalanceConfig = {
  towers: {
    king: {
          id: 'king', name: '主塔',
          hp: 4000, damage: 84, attackSpeed: 1.0, attackRange: 150,
          targetType: 'both', radius: 34,
          projectile: { id: 'cannonball', speed: 520 },
          tags: ['building'],
          art: { sprite: 'kingTower' },
        },
        defense: {
          id: 'defense', name: '防御塔',
          hp: 2500, damage: 70, attackSpeed: 0.9, attackRange: 165,
          targetType: 'both', radius: 28,
          projectile: { id: 'cannonball', speed: 520 },
          tags: ['building'],
          art: { sprite: 'defenseTower' },
        },
    },

    units: {
      knight: {
       id: 'knight', name: '骑士', hp: 660, damage: 68, attackSpeed: 1.2,
       attackRange: 12, moveSpeed: 90, targetType: 'ground', attackType:
'melee',
       count: 1, radius: 14, projectile: null,
       tags: ['ground', 'melee', 'troop'], art: { sprite: 'knight' },
    },
    archers: {
       id: 'archers', name: '弓箭手', hp: 125, damage: 45, attackSpeed: 1.0,
       attackRange: 150, moveSpeed: 90, targetType: 'both', attackType:
'ranged',
       count: 2, radius: 12, projectile: { id: 'arrow', speed: 620 },
       tags: ['ground', 'ranged', 'troop'], art: { sprite: 'archers' },
    },
    giant: {
      id: 'giant', name: '巨人', hp: 2000, damage: 110, attackSpeed: 1.5,
      attackRange: 14, moveSpeed: 55, targetType: 'ground', attackType:
'melee',
      count: 1, radius: 20, projectile: null,



       tags: ['ground', 'melee', 'tank'], art: { sprite: 'giant' },
    },
    goblin: {
       id: 'goblin', name: '哥布林', hp: 90, damage: 50, attackSpeed: 1.1,
       attackRange: 11, moveSpeed: 120, targetType: 'ground', attackType:
'melee',
       count: 3, radius: 10, projectile: null,
       tags: ['ground', 'melee', 'swarm'], art: { sprite: 'goblin' },
    },
    bomber: {
        id: 'bomber', name: '炸弹人', hp: 120, damage: 130, attackSpeed: 1.9,
        attackRange: 70, moveSpeed: 80, targetType: 'ground', attackType:
'ranged',
        count: 1, radius: 12, hitType: 'aoe', aoeRadius: 44,
        projectile: { id: 'bomb', speed: 480 },
        tags: ['ground', 'ranged', 'aoe'], art: { sprite: 'bomber' },
     },
  },

  buildings: {
    cannon: {
       id: 'cannon', name: '加农炮', hp: 700, lifetime: 30,
       damage: 95, attackSpeed: 1.0, attackRange: 140, targetType: 'ground',
       radius: 24,
       projectile: { id: 'cannonball', speed: 520 },
       tags: ['building'], art: { sprite: 'buildingCannon' },
    },
  },

  spells: {
    fireball: {
       id: 'fireball', name: '火球', damage: 210, radius: 70,
       effect: 'damage', art: { sprite: 'spellFireball' },
    },
    zap: {
       id: 'zap', name: '雷电', damage: 65, radius: 90,
       effect: 'stun', duration: 0.5, art: { sprite: 'spellZap' },
    },
  },

  projectiles: {
     cannonball: { id: 'cannonball', speed: 520, radius: 6 },
     arrow: { id: 'arrow', speed: 620, radius: 5 },
     bomb: { id: 'bomb', speed: 480, radius: 7 },
  },

  cards: {
    knight: { id: 'knight', name: '骑士',     cost: 3, category: 'unit',
payloadId: 'knight', art: { sprite: 'cardKnight' } },
    archers: { id: 'archers', name: '弓箭手', cost: 3, category: 'unit',
payloadId: 'archers', art: { sprite: 'cardArchers' } },
    giant:   { id: 'giant',   name: '巨人',    cost: 5, category: 'unit',
payloadId: 'giant',   art: { sprite: 'cardGiant' } },




    goblin: { id: 'goblin', name: '哥布林', cost: 2, category: 'unit',
payloadId: 'goblin', art: { sprite: 'cardGoblin' } },
    bomber: { id: 'bomber', name: '炸弹人', cost: 3, category: 'unit',
payloadId: 'bomber', art: { sprite: 'cardBomber' } },
    fireball:{ id: 'fireball',name: '火球',    cost: 4, category: 'spell', payloadId: 'fireball',art: { sprite: 'cardFireball' } },
    zap:     { id: 'zap',     name: '雷电',    cost: 2, category: 'spell', payloadId: 'zap',     art: { sprite: 'cardZap' } },
     cannon: { id: 'cannon', name: '加农炮', cost: 3, category: 'building', payloadId: 'cannon', art: { sprite: 'cardCannon' } },
  },

   starterDeck: ['knight', 'archers', 'giant', 'goblin', 'bomber', 'fireball', 'zap', 'cannon'], };
