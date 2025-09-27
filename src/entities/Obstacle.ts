import { type Position } from "../types";
import { Utils } from "../utils/Utils";

export class Obstacle {
  private obstacles: Position[] = [];

  constructor() {}

  generateSimpleGrid(gridWidth: number, gridHeight: number): void {
    this.obstacles = [];
    // No obstacles for level 1
  }

  generateGridBlocks(gridWidth: number, gridHeight: number): void {
    this.obstacles = [];
    // Create some scattered blocks
    const numBlocks = Utils.randomInt(5, 10);

    for (let i = 0; i < numBlocks; i++) {
      const position = Utils.randomPosition(gridWidth, gridHeight);
      // Avoid center area where snake starts
      if (
        Math.abs(position.x - gridWidth / 2) > 3 ||
        Math.abs(position.y - gridHeight / 2) > 3
      ) {
        this.obstacles.push(position);
      }
    }
  }

  generateMoreGrid(gridWidth: number, gridHeight: number): void {
    this.obstacles = [];
    // Create border obstacles and some internal walls

    // Top and bottom borders
    for (let x = 0; x < gridWidth; x++) {
      if (x % 3 === 0) {
        // Partial borders with gaps
        this.obstacles.push({ x, y: 2 });
        this.obstacles.push({ x, y: gridHeight - 3 });
      }
    }

    // Left and right borders
    for (let y = 0; y < gridHeight; y++) {
      if (y % 3 === 0) {
        this.obstacles.push({ x: 2, y });
        this.obstacles.push({ x: gridWidth - 3, y });
      }
    }

    // // Some internal obstacles
    // const centerX = Math.floor(gridWidth / 2);
    // const centerY = Math.floor(gridHeight / 2);

    // // Cross pattern in center
    // for (let i = -2; i <= 2; i++) {
    //   if (i !== 0) {
    //     // Leave center free
    //     this.obstacles.push({ x: centerX + i, y: centerY });
    //     this.obstacles.push({ x: centerX, y: centerY + i });
    //   }
    // }
  }

  getObstacles(): Position[] {
    return [...this.obstacles];
  }

  clear(): void {
    this.obstacles = [];
  }

  addObstacle(position: Position): void {
    if (!Utils.isPositionInArray(position, this.obstacles)) {
      this.obstacles.push({ ...position });
    }
  }
}
