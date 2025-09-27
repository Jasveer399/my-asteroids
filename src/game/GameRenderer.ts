// src/game/GameRenderer.ts - CORRECT AND COMPLETE FILE
import { type Position, type FoodItem, FoodType } from "../types";
import { COLORS, GAME_CONFIG } from "../utils/Constants";

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
  }

  clear(): void {
    this.ctx.fillStyle = COLORS.BACKGROUND;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawGrid(): void {
    this.ctx.strokeStyle = COLORS.GRID;
    this.ctx.lineWidth = 0.5;
    this.ctx.globalAlpha = 0.3;

    // Vertical lines
    for (let x = 0; x <= this.canvas.width; x += GAME_CONFIG.GRID_SIZE) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    // Horizontal lines
    for (let y = 0; y <= this.canvas.height; y += GAME_CONFIG.GRID_SIZE) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }

    this.ctx.globalAlpha = 1;
  }

  drawSnake(snakeBody: Position[]): void {
    snakeBody.forEach((segment, index) => {
      const x = segment.x * GAME_CONFIG.GRID_SIZE;
      const y = segment.y * GAME_CONFIG.GRID_SIZE;

      if (index === 0) {
        // Head
        this.ctx.fillStyle = COLORS.SNAKE_HEAD;
        this.ctx.fillRect(
          x + 1,
          y + 1,
          GAME_CONFIG.GRID_SIZE - 2,
          GAME_CONFIG.GRID_SIZE - 2
        );

        // Add eyes
        this.ctx.fillStyle = "white";
        this.ctx.fillRect(x + 4, y + 4, 3, 3);
        this.ctx.fillRect(x + GAME_CONFIG.GRID_SIZE - 7, y + 4, 3, 3);

        this.ctx.fillStyle = "black";
        this.ctx.fillRect(x + 5, y + 5, 1, 1);
        this.ctx.fillRect(x + GAME_CONFIG.GRID_SIZE - 6, y + 5, 1, 1);
      } else {
        // Body
        this.ctx.fillStyle = COLORS.SNAKE_BODY;
        this.ctx.fillRect(
          x + 2,
          y + 2,
          GAME_CONFIG.GRID_SIZE - 4,
          GAME_CONFIG.GRID_SIZE - 4
        );

        // Add some texture
        this.ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        this.ctx.fillRect(x + 3, y + 3, GAME_CONFIG.GRID_SIZE - 6, 2);
      }
    });
  }

  drawFood(foodItems: FoodItem[]): void {
    const now = Date.now();

    foodItems.forEach((food) => {
      const x = food.position.x * GAME_CONFIG.GRID_SIZE;
      const y = food.position.y * GAME_CONFIG.GRID_SIZE;
      const centerX = x + GAME_CONFIG.GRID_SIZE / 2;
      const centerY = y + GAME_CONFIG.GRID_SIZE / 2;

      // Check if food is about to disappear
      let isWarning = false;
      if (food.disappearTime) {
        const timeLeft = food.disappearTime - now;
        isWarning = timeLeft <= GAME_CONFIG.FOOD_DISAPPEAR_WARNING;
      }

      // Animate warning food
      if (isWarning && Math.floor(now / 200) % 2) {
        this.ctx.globalAlpha = 0.5;
      }

      if (food.type === FoodType.BOMB) {
        // Draw bomb food (looks same as normal but with hidden indicator)
        this.ctx.fillStyle = COLORS.FOOD_BOMB;
        this.ctx.beginPath();
        this.ctx.arc(
          centerX,
          centerY,
          GAME_CONFIG.GRID_SIZE / 2 - 3,
          0,
          2 * Math.PI
        );
        this.ctx.fill();

        // Subtle difference - slightly different shine (very hard to notice)
        this.ctx.fillStyle = "rgba(255, 100, 100, 0.8)";
        this.ctx.beginPath();
        this.ctx.arc(centerX - 2, centerY - 2, 2, 0, 2 * Math.PI);
        this.ctx.fill();
      } else {
        // Normal food
        this.ctx.fillStyle = COLORS.FOOD_NORMAL;
        this.ctx.beginPath();
        this.ctx.arc(
          centerX,
          centerY,
          GAME_CONFIG.GRID_SIZE / 2 - 3,
          0,
          2 * Math.PI
        );
        this.ctx.fill();

        // Add highlight
        this.ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        this.ctx.beginPath();
        this.ctx.arc(centerX - 2, centerY - 2, 3, 0, 2 * Math.PI);
        this.ctx.fill();
      }

      this.ctx.globalAlpha = 1;
    });
  }

  drawObstacles(obstacles: Position[]): void {
    this.ctx.fillStyle = COLORS.OBSTACLE;

    obstacles.forEach((obstacle) => {
      const x = obstacle.x * GAME_CONFIG.GRID_SIZE;
      const y = obstacle.y * GAME_CONFIG.GRID_SIZE;

      this.ctx.fillRect(x, y, GAME_CONFIG.GRID_SIZE, GAME_CONFIG.GRID_SIZE);

      // Add some texture
      this.ctx.fillStyle = "rgba(139, 69, 19, 0.8)";
      this.ctx.fillRect(
        x + 2,
        y + 2,
        GAME_CONFIG.GRID_SIZE - 4,
        GAME_CONFIG.GRID_SIZE - 4
      );

      this.ctx.fillStyle = "rgba(160, 82, 45, 0.6)";
      this.ctx.fillRect(x + 1, y + 1, 2, 2);
      this.ctx.fillRect(
        x + GAME_CONFIG.GRID_SIZE - 3,
        y + GAME_CONFIG.GRID_SIZE - 3,
        2,
        2
      );

      this.ctx.fillStyle = COLORS.OBSTACLE;
    });
  }

  drawCrocodiles(crocodiles: any[]): void {
    crocodiles.forEach((crocodile) => {
      const x = crocodile.position.x * GAME_CONFIG.GRID_SIZE;
      const y = crocodile.position.y * GAME_CONFIG.GRID_SIZE;

      // Body
      this.ctx.fillStyle = COLORS.CROCODILE;
      this.ctx.fillRect(
        x + 1,
        y + 1,
        GAME_CONFIG.GRID_SIZE - 2,
        GAME_CONFIG.GRID_SIZE - 2
      );

      // Pattern
      this.ctx.fillStyle = "rgba(0, 100, 0, 0.7)";
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          if ((i + j) % 2 === 0) {
            this.ctx.fillRect(x + 3 + i * 4, y + 3 + j * 4, 3, 3);
          }
        }
      }

      // Eyes (red to show they're dangerous)
      this.ctx.fillStyle = "red";
      this.ctx.fillRect(x + 4, y + 3, 2, 2);
      this.ctx.fillRect(x + GAME_CONFIG.GRID_SIZE - 6, y + 3, 2, 2);
    });
  }

  drawExplosion(position: Position, frame: number): void {
    const x = position.x * GAME_CONFIG.GRID_SIZE + GAME_CONFIG.GRID_SIZE / 2;
    const y = position.y * GAME_CONFIG.GRID_SIZE + GAME_CONFIG.GRID_SIZE / 2;

    const maxRadius = GAME_CONFIG.GRID_SIZE * 2;
    const radius = (frame / 10) * maxRadius;

    // Outer ring (orange)
    this.ctx.fillStyle = `rgba(255, 100, 0, ${1 - frame / 10})`;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
    this.ctx.fill();

    // Inner ring (yellow)
    this.ctx.fillStyle = `rgba(255, 255, 0, ${1 - frame / 10})`;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius * 0.7, 0, 2 * Math.PI);
    this.ctx.fill();

    // Core (white)
    this.ctx.fillStyle = `rgba(255, 255, 255, ${1 - frame / 10})`;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius * 0.4, 0, 2 * Math.PI);
    this.ctx.fill();
  }

  // Additional utility methods for rendering effects

  drawGameOverOverlay(): void {
    // Semi-transparent overlay
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawPauseOverlay(): void {
    // Semi-transparent overlay
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Pause text
    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 48px Arial";
    this.ctx.textAlign = "center";
    this.ctx.fillText("PAUSED", this.canvas.width / 2, this.canvas.height / 2);
  }

  drawLevelTransition(levelNumber: number, levelName: string): void {
    // Background overlay
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Level number
    this.ctx.fillStyle = "#4ecdc4";
    this.ctx.font = "bold 64px Arial";
    this.ctx.textAlign = "center";
    this.ctx.fillText(
      `Level ${levelNumber}`,
      this.canvas.width / 2,
      this.canvas.height / 2 - 40
    );

    // Level name
    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 24px Arial";
    this.ctx.fillText(
      levelName,
      this.canvas.width / 2,
      this.canvas.height / 2 + 20
    );
  }

  drawCountdown(count: number): void {
    // Countdown text
    this.ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    this.ctx.font = "bold 72px Arial";
    this.ctx.textAlign = "center";
    this.ctx.strokeStyle = "black";
    this.ctx.lineWidth = 3;

    const text = count === 0 ? "GO!" : count.toString();
    this.ctx.strokeText(text, this.canvas.width / 2, this.canvas.height / 2);
    this.ctx.fillText(text, this.canvas.width / 2, this.canvas.height / 2);
  }

  drawDebugInfo(debugInfo: any): void {
    if (!debugInfo) return;

    this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    this.ctx.fillRect(10, 10, 200, 120);

    this.ctx.fillStyle = "white";
    this.ctx.font = "12px monospace";
    this.ctx.textAlign = "left";

    let y = 25;
    Object.entries(debugInfo).forEach(([key, value]) => {
      this.ctx.fillText(`${key}: ${value}`, 15, y);
      y += 15;
    });
  }
}
