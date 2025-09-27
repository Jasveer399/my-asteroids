import type { LevelConfig, Position } from "../types";

export class LevelManager {
  private levels: LevelConfig[] = [];
  private currentLevel: number = 5;

  constructor() {
    this.initializeLevels();
  }

  private initializeLevels(): void {
    this.levels = [
      {
        level: 1,
        name: "Simple Start",
        description: "Classic snake game with simple grid",
        obstacles: [],
        speed: 200,
        hasDisappearingFood: false,
        hasBombFood: false,
        crocodiles: [],
        targetScore: 20,
      },
      {
        level: 2,
        name: "Block Party",
        description: "Watch out for the obstacles!",
        obstacles: this.generateLevel2Obstacles(),
        speed: 180,
        hasDisappearingFood: false,
        hasBombFood: false,
        crocodiles: [],
        targetScore: 40,
      },
      {
        level: 3,
        name: "Maze Master",
        description: "Navigate through the complex maze",
        obstacles: this.generateLevel3Obstacles(),
        speed: 160,
        hasDisappearingFood: false,
        hasBombFood: false,
        crocodiles: [],
        targetScore: 60,
      },
      {
        level: 4,
        name: "Vanishing Feast",
        description: "Food disappears after 5 seconds!",
        obstacles: this.generateLevel2Obstacles(),
        speed: 150,
        hasDisappearingFood: true,
        foodDisappearTime: 5000,
        hasBombFood: false,
        crocodiles: [],
        targetScore: 80,
      },
      {
        level: 5,
        name: "Explosive Dining",
        description: "Some food is dangerous! Both look the same...",
        obstacles: this.generateLevel3Obstacles(),
        speed: 140,
        hasDisappearingFood: true,
        foodDisappearTime: 7000,
        hasBombFood: true,
        crocodiles: [],
        targetScore: 100,
      },
      {
        level: 6,
        name: "Crocodile Hunter",
        description: "Crocodiles are hunting you!",
        obstacles: this.generateLevel3Obstacles(),
        speed: 130,
        hasDisappearingFood: true,
        foodDisappearTime: 6000,
        hasBombFood: true,
        crocodiles: [
          { x: 5, y: 5 },
          { x: 25, y: 25 },
        ],
        targetScore: 200,
      },
    ];
  }

  private generateLevel2Obstacles(): Position[] {
    const obstacles: Position[] = [];
    // Scattered blocks
    const positions = [
      { x: 8, y: 8 },
      { x: 9, y: 8 },
      { x: 10, y: 8 },
      { x: 18, y: 12 },
      { x: 19, y: 12 },
      { x: 20, y: 12 },
      { x: 5, y: 20 },
      { x: 6, y: 20 },
      { x: 7, y: 20 },
      { x: 22, y: 6 },
      { x: 23, y: 6 },
      { x: 24, y: 6 },
    ];
    return positions;
  }

  private generateLevel3Obstacles(): Position[] {
    const obstacles: Position[] = [];
    const gridWidth = 30;
    const gridHeight = 30;

    // Create border walls with gaps
    for (let x = 0; x < gridWidth; x++) {
      if (x % 4 !== 2) {
        // Leave gaps every 4 units
        obstacles.push({ x, y: 3 });
        obstacles.push({ x, y: gridHeight - 4 });
      }
    }

    for (let y = 0; y < gridHeight; y++) {
      if (y % 4 !== 2) {
        obstacles.push({ x: 3, y });
        obstacles.push({ x: gridWidth - 4, y });
      }
    }

    // Internal maze walls
    const centerX = Math.floor(gridWidth / 2);
    const centerY = Math.floor(gridHeight / 2);

    // Cross pattern
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i) !== 1) {
        // Leave some gaps
        obstacles.push({ x: centerX + i, y: centerY });
        obstacles.push({ x: centerX, y: centerY + i });
      }
    }

    // L-shaped obstacles
    const lShapes = [
      { x: 8, y: 8 },
      { x: 9, y: 8 },
      { x: 8, y: 9 },
      { x: 22, y: 22 },
      { x: 21, y: 22 },
      { x: 22, y: 21 },
    ];
    obstacles.push(...lShapes);

    return obstacles;
  }

  getCurrentLevel(): LevelConfig {
    return this.levels[this.currentLevel - 1] || this.levels[0];
  }

  nextLevel(): boolean {
    if (this.currentLevel < this.levels.length) {
      this.currentLevel++;
      return true;
    }
    return false;
  }

  setLevel(level: number): void {
    this.currentLevel = Math.max(1, Math.min(level, this.levels.length));
  }

  getCurrentLevelNumber(): number {
    return this.currentLevel;
  }

  getTotalLevels(): number {
    return this.levels.length;
  }

  isLastLevel(): boolean {
    return this.currentLevel >= this.levels.length;
  }

  reset(): void {
    this.currentLevel = 1;
  }
}
