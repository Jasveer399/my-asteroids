import {
  Direction,
  DirectionVectors,
  getOppositeDirection,
  type Position,
} from "../types";
import { GAME_CONFIG } from "../utils/Constants";

export class Snake {
  private body: Position[] = [];
  private direction: Direction = Direction.RIGHT;
  private nextDirection: Direction = Direction.RIGHT;
  private growthPending: number = 0;

  constructor(startPosition: Position) {
    this.body = [{ ...startPosition }];
  }

  move(): void {
    this.direction = this.nextDirection;
    const head = { ...this.body[0] };
    const dirVector = DirectionVectors[this.direction];

    head.x += dirVector.x;
    head.y += dirVector.y;

    this.body.unshift(head);

    if (this.growthPending > 0) {
      this.growthPending--;
    } else {
      this.body.pop();
    }
  }

  grow(segments: number = 1): void {
    this.growthPending += segments;
  }

  changeDirection(newDirection: Direction): void {
    if (this.direction === getOppositeDirection(newDirection)) {
      return; // Can't reverse direction
    }
    this.nextDirection = newDirection;
  }

  checkSelfCollision(): boolean {
    const head = this.body[0];
    return this.body
      .slice(1)
      .some((segment) => segment.x === head.x && segment.y === head.y);
  }

  checkWallCollision(width: number, height: number): boolean {
    const head = this.body[0];
    const gridWidth = Math.floor(width / GAME_CONFIG.GRID_SIZE);
    const gridHeight = Math.floor(height / GAME_CONFIG.GRID_SIZE);

    return (
      head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight
    );
  }

  checkObstacleCollision(obstacles: Position[]): boolean {
    const head = this.body[0];
    return obstacles.some(
      (obstacle) => obstacle.x === head.x && obstacle.y === head.y
    );
  }

  getHead(): Position {
    return { ...this.body[0] };
  }

  getBody(): Position[] {
    return [...this.body];
  }

  getLength(): number {
    return this.body.length;
  }

  reset(startPosition: Position): void {
    this.body = [{ ...startPosition }];
    this.direction = Direction.RIGHT;
    this.nextDirection = Direction.RIGHT;
    this.growthPending = 0;
  }
}
