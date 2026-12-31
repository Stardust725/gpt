// 资源加载与缓存：按 manifest 预加载图片，失败回退 null（渲染层画占位图形）。依赖：AssetManifest。

export class ResourceManager {
  constructor(manifest) {
    this.manifest = manifest;
    this.images = new Map(); // path -> Image | null
  }

  async loadAll() {
    const paths = new Set();
    for (const key in this.manifest.sprites) paths.add(this.manifest.sprites[key].path);
    await Promise.all([...paths].map((p) => this.loadImage(p)));
  }

  loadImage(path) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { this.images.set(path, img); resolve(img); };
      img.onerror = () => { this.images.set(path, null); resolve(null); }; // 缺失不阻塞
      img.src = this.manifest.basePath + path;
    });
  }

  getImage(path) { return this.images.get(path) || null; }
  getSprite(key) { return this.manifest.sprites[key] || null; }
}
