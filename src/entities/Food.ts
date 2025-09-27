import { type Position, FoodType, type FoodItem } from "../types";
import { GAME_CONFIG } from "../utils/Constants";
import { Utils } from "../utils/Utils";

export class Food {
  private items: FoodItem[] = [];
  private gridWidth: number;
  private gridHeight: number;

  constructor(canvasWidth: number, canvasHeight: number) {
    this.gridWidth = Math.floor(canvasWidth / GAME_CONFIG.GRID_SIZE);
    this.gridHeight = Math.floor(canvasHeight / GAME_CONFIG.GRID_SIZE);
  }

  spawnFood(
    forbiddenPositions: Position[],
    type: FoodType = FoodType.NORMAL,
    disappearAfter?: number
  ): boolean {
    let attempts = 0;
    let position: Position;

    do {
      position = Utils.randomPosition(this.gridWidth, this.gridHeight);
      attempts++;
    } while (
      attempts < 100 &&
      (Utils.isPositionInArray(position, forbiddenPositions) ||
        this.items.some(
          (item) =>
            item.position.x === position.x && item.position.y === position.y
        ))
    );

    if (attempts >= 100) return false;

    const now = Date.now();
    const foodItem: FoodItem = {
      position,
      type,
      spawnTime: now,
      disappearTime: disappearAfter ? now + disappearAfter : undefined,
    };

    this.items.push(foodItem);
    return true;
  }

  update(): void {
    const now = Date.now();
    this.items = this.items.filter(
      (item) => !item.disappearTime || now < item.disappearTime
    );
  }

  checkCollision(position: Position): FoodItem | null {
    const collided = this.items.find(
      (item) => item.position.x === position.x && item.position.y === position.y
    );

    if (collided) {
      this.items = this.items.filter((item) => item !== collided);
      return collided;
    }

    return null;
  }

  getItems(): FoodItem[] {
    return [...this.items];
  }

  clear(): void {
    this.items = [];
  }

  getWarningItems(
    warningTime: number = GAME_CONFIG.FOOD_DISAPPEAR_WARNING
  ): FoodItem[] {
    const now = Date.now();
    return this.items.filter(
      (item) => item.disappearTime && item.disappearTime - now <= warningTime
    );
  }
}
