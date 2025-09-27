export interface Position {
  x: number;
  y: number;
}

export class Vector2 implements Position {
  constructor(public x: number, public y: number) {}

  static zero(): Vector2 {
    return new Vector2(0, 0);
  }

  static fromPosition(pos: Position): Vector2 {
    return new Vector2(pos.x, pos.y);
  }

  equals(other: Position): boolean {
    return this.x === other.x && this.y === other.y;
  }

  add(other: Position): Vector2 {
    return new Vector2(this.x + other.x, this.y + other.y);
  }

  clone(): Vector2 {
    return new Vector2(this.x, this.y);
  }
}
