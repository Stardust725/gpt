// 发布/订阅事件总线：战斗层发事件，UI / AI / 特效订阅。依赖：无。

export class EventBus {



    constructor() {
      this.listeners = new Map();
    }

    on(name, handler) {
      if (!this.listeners.has(name)) this.listeners.set(name, new Set());
      this.listeners.get(name).add(handler);
      return () => this.off(name, handler);
    }

    off(name, handler) {
      this.listeners.get(name)?.delete(handler);
    }

    emit(name, payload) {
      const set = this.listeners.get(name);
      if (!set) return;
      for (const handler of [...set]) {
        try { handler(payload); }
        catch (e) { console.error('[EventBus]', name, e); }
      }
    }
}
