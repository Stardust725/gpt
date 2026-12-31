// 顶层容器：组装各子系统，编排固定步长 update，接入 AI 与胜负判定，支持重开。渲染器由 main.js 注入。 // 依赖：config, EventBus, GameState, GameLoop, cards, systems, entities, battle, ai。

import { GameConfig } from '../config/GameConfig.js';
import { EventBus } from './EventBus.js';
import { GameState } from './GameState.js';
import { GameLoop } from './GameLoop.js';
import { CardManager } from '../cards/CardManager.js';
import { ElixirSystem } from '../systems/ElixirSystem.js';
import { DeploymentSystem } from '../systems/DeploymentSystem.js';
import { EntityFactory } from '../entities/EntityFactory.js';
import { TargetSystem } from '../battle/TargetSystem.js';
import { MovementSystem } from '../battle/MovementSystem.js';
import { CombatSystem } from '../battle/CombatSystem.js';
import { ProjectileSystem } from '../battle/ProjectileSystem.js';
import { VictorySystem } from '../systems/VictorySystem.js';
import { AIController } from '../ai/AIController.js';
import { AIDifficulty } from '../ai/AIDifficulty.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.bus = new EventBus();



      this.state = new GameState();
      this.renderer = null;

    this.factory = new EntityFactory(this.state);
    this.cardManager = new CardManager(this.state, this.bus, () =>
this.state.nextCardInstanceId());
    this.elixirSystem = new ElixirSystem(this.state, this.bus);
    this.combatSystem = new CombatSystem(this.state, this.bus, this.factory);
    this.projectileSystem = new ProjectileSystem(this.state, this.bus,
this.combatSystem);
    this.targetSystem = new TargetSystem(this.state);
    this.movementSystem = new MovementSystem(this.state);
    this.deploymentSystem = new DeploymentSystem(
       this.state, this.bus, this.cardManager, this.elixirSystem, this.factory, this.combatSystem
    );
    this.victorySystem = new VictorySystem(this.state, this.bus);
    this.aiController = new AIController(
       this.state, this.bus, this.deploymentSystem, AIDifficulty.normal
    );

      this.loop = new GameLoop({
        update: (dt) => this.update(dt),
        render: () => this.render(),
        fixedTimestep: GameConfig.fixedTimestep,
        maxDelta: GameConfig.maxFrameDelta,
      });
  }

  init() {
    this._spawnTowers();
    for (const player of this.state.players) this.cardManager.initDeck(player);
    this.state.phase = 'ready';
  }

  start() {
    if (this.state.phase !== 'ready') return;
    this.state.phase = 'battle';
    this.bus.emit('game:phase', { phase: 'battle' });
    this.loop.start();
  }

  restart() {
    this.loop.stop();
    this.state.reset();
    this.aiController.reset();
    this.init();
    this.start();
  }

  update(dt) {
    const state = this.state;
    if (state.phase !== 'battle' && state.phase !== 'overtime') return;
    state.elapsed += dt;
    state.timeLeft = Math.max(0, state.timeLeft - dt);

      this.elixirSystem.update(dt);
      this.cardManager.tick(dt);
      this.aiController.tick(dt);
      this.deploymentSystem.processCommands();



      this.targetSystem.update();
      this.movementSystem.update(dt);
      this.combatSystem.update(dt);
      this.projectileSystem.update(dt);

      for (const [id, e] of state.entities) {
        if (e.hp <= 0 && e.kind !== 'tower') state.entities.delete(id);
      }
      state.effects = state.effects.filter((fx) => (fx.t += dt) < fx.duration);

      const result = this.victorySystem.update();
      if (result) this._endGame(result);
  }

  _endGame(result) {
    const state = this.state;
    if (state.phase === 'ended') return;
    state.phase = 'ended';
    state.winner = result.winner;
    state.winReason = result.reason;
    this.bus.emit('game:over', { winner: state.winner, reason:
state.winReason });
  }

  render() {
    if (this.renderer) this.renderer.render(this.state);
  }

  _spawnTowers() {
    for (const side of [0, 1]) {
      const player = this.state.players[side];
      const positions = GameConfig.towerPositions[side];
      const king = this.factory.createTower(side, 'king', positions.king);
      player.kingTowerId = king.id;
      const defs = positions.defenses.map((p) => this.factory.createTower(side, 'defense', p));
      player.defenseTowerIds = defs.map((t) => t.id);
    }
  }
}
