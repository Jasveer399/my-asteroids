import { type Position, Direction, DirectionVectors } from "../types";
import { GAME_CONFIG } from "../utils/Constants";
import { Utils } from "../utils/Utils";

interface CrocodileEntity {
  position: Position;
  direction: Direction;
  lastMoveTime: number;
  targetPosition?: Position;
}

export class Crocodile {
  private crocodiles: CrocodileEntity[] = [];
  private gridWidth: number;
  private gridHeight: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.gridWidth = Math.floor(canvasWidth / GAME_CONFIG.GRID_SIZE);
    this.gridHeight = Math.floor(canvasHeight / GAME_CONFIG.GRID_SIZE);
  }

  spawn(positions: Position[]): void {
    this.crocodiles = [];
    const now = Date.now();

    positions.forEach((pos) => {
      this.crocodiles.push({
        position: { ...pos },
        direction: Direction.RIGHT,
        lastMoveTime: now,
      });
    });
  }

  update(snakePosition: Position, obstacles: Position[]): void {
    const now = Date.now();

    this.crocodiles.forEach((crocodile) => {
      if (now - crocodile.lastMoveTime >= GAME_CONFIG.CROCODILE_MOVE_INTERVAL) {
        this.moveCrocodile(crocodile, snakePosition, obstacles);
        crocodile.lastMoveTime = now;
      }
    });
  }

  private moveCrocodile(
    crocodile: CrocodileEntity,
    snakePosition: Position,
    obstacles: Position[]
  ): void {
    // Simple AI: move towards snake if close, otherwise random movement
    const distance = Utils.distance(crocodile.position, snakePosition);

    if (distance < 5) {
      // Chase snake
      this.moveTowards(crocodile, snakePosition, obstacles);
    } else {
      // Random movement
      this.moveRandomly(crocodile, obstacles);
    }
  }

  private moveTowards(
    crocodile: CrocodileEntity,
    target: Position,
    obstacles: Position[]
  ): void {
    const dx = target.x - crocodile.position.x;
    const dy = target.y - crocodile.position.y;

    let newDirection: Direction;

    if (Math.abs(dx) > Math.abs(dy)) {
      newDirection = dx > 0 ? Direction.RIGHT : Direction.LEFT;
    } else {
      newDirection = dy > 0 ? Direction.DOWN : Direction.UP;
    }

    const newPosition = this.getNewPosition(crocodile.position, newDirection);

    if (this.isValidPosition(newPosition, obstacles)) {
      crocodile.position = newPosition;
      crocodile.direction = newDirection;
    } else {
      this.moveRandomly(crocodile, obstacles);
    }
  }

  private moveRandomly(
    crocodile: CrocodileEntity,
    obstacles: Position[]
  ): void {
    const directions = [
      Direction.UP,
      Direction.DOWN,
      Direction.LEFT,
      Direction.RIGHT,
    ];
    const validMoves = directions.filter((dir) => {
      const newPos = this.getNewPosition(crocodile.position, dir);
      return this.isValidPosition(newPos, obstacles);
    });

    if (validMoves.length > 0) {
      const randomDir = validMoves[Utils.randomInt(0, validMoves.length - 1)];
      crocodile.position = this.getNewPosition(crocodile.position, randomDir);
      crocodile.direction = randomDir;
    }
  }

  private getNewPosition(position: Position, direction: Direction): Position {
    const dirVector = DirectionVectors[direction];
    return {
      x: position.x + dirVector.x,
      y: position.y + dirVector.y,
    };
  }

  private isValidPosition(position: Position, obstacles: Position[]): boolean {
    // Check bounds
    if (
      position.x < 0 ||
      position.x >= this.gridWidth ||
      position.y < 0 ||
      position.y >= this.gridHeight
    ) {
      return false;
    }

    // Check obstacles
    if (Utils.isPositionInArray(position, obstacles)) {
      return false;
    }

    // Check other crocodiles
    if (
      this.crocodiles.some(
        (c) => c.position.x === position.x && c.position.y === position.y
      )
    ) {
      return false;
    }

    return true;
  }

  checkCollision(position: Position): boolean {
    return this.crocodiles.some(
      (crocodile) =>
        crocodile.position.x === position.x &&
        crocodile.position.y === position.y
    );
  }

  getCrocodiles(): CrocodileEntity[] {
    return [...this.crocodiles];
  }

  clear(): void {
    this.crocodiles = [];
  }
}
