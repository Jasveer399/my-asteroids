import type { Position } from "./Position";

export interface LevelConfig {
  level: number;
  name: string;
  description: string;
  obstacles: Position[];
  speed: number;
  hasDisappearingFood: boolean;
  foodDisappearTime?: number;
  hasBombFood: boolean;
  crocodiles: Position[];
  targetScore: number;
  timeLimit?: number;
}
