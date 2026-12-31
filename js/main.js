// 入口：初始化资源、画布、相机、渲染器、UI、输入、结算屏与 Game，绑定窗口尺寸变化。
// 依赖：Game, Renderer, Camera, ResourceManager, InputManager, CardUI, GameUI, ResultScreen, config。

import { Game } from './core/Game.js';
import { Renderer } from './engine/Renderer.js';
import { Camera } from './engine/Camera.js';
import { ResourceManager } from './engine/ResourceManager.js';
import { InputManager } from './engine/InputManager.js';
import { CardUI } from './ui/CardUI.js';
import { GameUI } from './ui/GameUI.js';
import { ResultScreen } from './ui/ResultScreen.js';
import { GameConfig } from './config/GameConfig.js';
import { AssetManifest } from './config/AssetManifest.js';

async function boot() {
  const canvas = document.getElementById('game-canvas');
  const wrap = document.getElementById('battlefield-wrap');
  const handEl = document.getElementById('hand');

  const resources = new ResourceManager(AssetManifest);
  await resources.loadAll();               // 图片缺失自动回退占位图形

  const camera = new Camera(GameConfig.logicWidth, GameConfig.logicHeight);
  const game = new Game(canvas);
  game.renderer = new Renderer(canvas, resources, camera);

  const cardUI = new CardUI(handEl, game.state, game.bus);
  const gameUI = new GameUI(game.state, game.bus);
  const resultScreen = new ResultScreen(game.bus, () => {
    resultScreen.hide();
    game.restart();
  });

  const input = new InputManager({
    canvas,
    camera,
    getSelected: () => cardUI.getSelectedInstanceId(),
    onCommand: (cmd) => game.deploymentSystem.enqueueCommand(cmd),
  });

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    camera.fitTo(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  game.init();
  cardUI.render();
  gameUI.render();
  game.start();

  window.game = game;                      // 控制台可调试：game.state / game.bus
}

boot();
