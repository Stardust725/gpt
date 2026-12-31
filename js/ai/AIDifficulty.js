// 难度参数：反应时间、圣水保留、攻击性、随机噪声。换难度=换一组参数。依赖：无。

export const AIDifficulty = {
  easy: {
    thinkInterval: 1.4,    // 决策间隔（秒）
    reactionTime: 0.8,     // 出牌延迟（秒）
    elixirReserve: 1.0,    // 圣水保留阈值
    aggression: 0.35,      // 主动进攻倾向 0..1
    cardPickNoise: 0.5,    // 随机选卡概率
  },
  normal: {
    thinkInterval: 0.9,
    reactionTime: 0.4,
    elixirReserve: 0.5,
    aggression: 0.6,
    cardPickNoise: 0.25,
  },
  hard: {
    thinkInterval: 0.6,
    reactionTime: 0.15,
    elixirReserve: 0,
    aggression: 0.85,
    cardPickNoise: 0.05,
  },
};
