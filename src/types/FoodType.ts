import type { Position } from "./Position";

export enum FoodType {
  NORMAL = "NORMAL",
  BOMB = "BOMB",
}

export interface FoodItem {
  position: Position;
  type: FoodType;
  spawnTime: number;
  disappearTime?: number;
}
