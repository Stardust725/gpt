// 空间网格：把实体按坐标分桶，加速范围查询（为大规模单位量预留）。依赖：无。

export class SpatialGrid {
  constructor(cellSize = 60) {
    this.cellSize = cellSize;
    this.cells = new Map();          // "cx,cy" -> Set<entityId>
  }

  clear() { this.cells.clear(); }

  insert(e) {
    const [cx, cy] = this._cell(e.pos.x, e.pos.y);
    const k = this._key(cx, cy);
    if (!this.cells.has(k)) this.cells.set(k, new Set());
    this.cells.get(k).add(e.id);
  }

  // 把 (x,y) 半径 radius 范围内所有桶里的实体 id 追加到 out
  query(x, y, radius, out) {
    const minX = Math.floor((x - radius) / this.cellSize);
    const maxX = Math.floor((x + radius) / this.cellSize);
    const minY = Math.floor((y - radius) / this.cellSize);
    const maxY = Math.floor((y + radius) / this.cellSize);
    for (let cx = minX; cx <= maxX; cx++) {
      for (let cy = minY; cy <= maxY; cy++) {
        const set = this.cells.get(this._key(cx, cy));
        if (set) for (const id of set) out.push(id);
      }
    }
  }

  _key(cx, cy) { return cx + ',' + cy; }
  _cell(x, y) { return [Math.floor(x / this.cellSize), Math.floor(y / this.cellSize)]; }
}
