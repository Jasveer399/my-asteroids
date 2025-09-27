import type { Position } from "../types";

export class Utils {
  static randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static randomPosition(maxX: number, maxY: number): Position {
    return {
      x: this.randomInt(0, maxX - 1),
      y: this.randomInt(0, maxY - 1),
    };
  }

  static isPositionInArray(position: Position, array: Position[]): boolean {
    return array.some((pos) => pos.x === position.x && pos.y === position.y);
  }

  static distance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  static clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  static formatTime(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  }
}
