class Map {
  constructor(data) {
    this.name = '';
    this.cols = CONFIG.MAP.cols;
    this.rows = CONFIG.MAP.rows;
    this.tileSize = CONFIG.MAP.tileSize;
    this.data = [];
    this.spawns = { player: [2, 2], enemies: [[25, 15], [27, 16], [24, 17], [10, 15], [21, 4]] };
    this._parse(data || Map.createDefaultData(this.cols, this.rows));
  }

  static TILE = {
    EMPTY: 0,
    WALL: 1,
    BRICK: 2,
    BUSH: 3,
    WATER: 4,
  };

  static createDefaultData(cols, rows) {
    const data = Array.from({ length: rows }, (_, row) => (
      Array.from({ length: cols }, (_, col) => {
        if (row === 0 || col === 0 || row === rows - 1 || col === cols - 1) return Map.TILE.WALL;
        if ((row === 6 || row === 13) && col > 3 && col < cols - 4 && col % 5 !== 0) return Map.TILE.BRICK;
        if ((col === 9 || col === 20) && row > 3 && row < rows - 4 && row % 4 !== 0) return Map.TILE.WALL;
        if (row > 8 && row < 12 && col > 13 && col < 17) return Map.TILE.WATER;
        if ((row + col) % 17 === 0) return Map.TILE.BUSH;
        return Map.TILE.EMPTY;
      })
    ));
    return { name: '废墟小镇', cols, rows, tileSize: CONFIG.MAP.tileSize, data };
  }

  _parse(data) {
    this.name = data.name || '废墟小镇';
    this.cols = data.cols || CONFIG.MAP.cols;
    this.rows = data.rows || CONFIG.MAP.rows;
    this.tileSize = data.tileSize || CONFIG.MAP.tileSize;
    this.data = Array.isArray(data.data) && data.data.length
      ? data.data
      : Map.createDefaultData(this.cols, this.rows).data;
    this.spawns = data.spawns || this.spawns;
  }

  async load(url) {
    const response = await fetch(url);
    this._parse(await response.json());
    return this;
  }

  getTile(col, row) {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return Map.TILE.WALL;
    return this.data[row]?.[col] ?? Map.TILE.EMPTY;
  }

  isWalkable(wx, wy) {
    const { col, row } = this.worldToTile(wx, wy);
    const tile = this.getTile(col, row);
    return tile === Map.TILE.EMPTY || tile === Map.TILE.BUSH;
  }

  worldToTile(wx, wy) {
    return { col: Math.floor(wx / this.tileSize), row: Math.floor(wy / this.tileSize) };
  }

  tileToWorld(col, row) {
    return { x: col * this.tileSize + this.tileSize / 2, y: row * this.tileSize + this.tileSize / 2 };
  }

  get width() {
    return this.cols * this.tileSize;
  }

  get height() {
    return this.rows * this.tileSize;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Map;
}
