// src/game/Game.ts - COMPLETE FILE
import { GameMode, Direction, FoodType, type Position } from "../types";
import { Snake } from "../entities/Snake";
import { Food } from "../entities/Food";
import { Obstacle } from "../entities/Obstacle";
import { Crocodile } from "../entities/Crocodile";
import { GameRenderer } from "./GameRenderer";
import { InputHandler } from "./InputHandler";
import { LevelManager } from "./LevelManager";
import { HUD } from "../ui/HUD";
import { GAME_CONFIG } from "../utils/Constants";
import { Storage } from "../utils/Storage";

enum GameState {
  PLAYING = "PLAYING",
  PAUSED = "PAUSED",
  GAME_OVER = "GAME_OVER",
  LEVEL_COMPLETE = "LEVEL_COMPLETE",
}

export class Game {
  private canvas: HTMLCanvasElement;
  private renderer: GameRenderer;
  private inputHandler: InputHandler;
  private hud: HUD;

  // Game entities
  private snake: Snake = new Snake({ x: 15, y: 15 }); // temp position
  private food: Food = new Food(
    GAME_CONFIG.CANVAS_WIDTH,
    GAME_CONFIG.CANVAS_HEIGHT
  );
  private obstacles: Obstacle = new Obstacle();
  private crocodiles: Crocodile = new Crocodile(
    GAME_CONFIG.CANVAS_WIDTH,
    GAME_CONFIG.CANVAS_HEIGHT
  );

  // Game state
  private gameState: GameState = GameState.PLAYING;
  private gameMode: GameMode;
  private levelManager: LevelManager;
  private score: number = 0;
  private lives: number = GAME_CONFIG.MAX_LIVES;
  private gameLoop: number | null = null;

  // Effects and animations
  private explosions: Array<{ position: Position; frame: number }> = [];

  // Callbacks
  private onGameEnd: () => void;

  constructor(mode: GameMode, onGameEnd: () => void) {
    this.gameMode = mode;
    this.onGameEnd = onGameEnd;

    // Get canvas and setup renderer
    this.canvas = document.getElementById("gameCanvas") as HTMLCanvasElement;
    this.renderer = new GameRenderer(this.canvas);

    // Initialize UI
    this.hud = new HUD();
    this.setupUIEventListeners();

    // Initialize level manager for level mode
    this.levelManager = new LevelManager();
    // Initialize game entities
    this.initializeEntities();

    // Setup input handling
    this.inputHandler = new InputHandler(
      this.changeDirection.bind(this),
      this.togglePause.bind(this)
    );

    // Show game screen
    this.showGameScreen();

    // Start the game
    this.start();
  }

  private initializeEntities(): void {
    const startPosition = {
      x: Math.floor(GAME_CONFIG.CANVAS_WIDTH / GAME_CONFIG.GRID_SIZE / 2),
      y: Math.floor(GAME_CONFIG.CANVAS_HEIGHT / GAME_CONFIG.GRID_SIZE / 2),
    };

    this.snake = new Snake(startPosition);
    this.food = new Food(GAME_CONFIG.CANVAS_WIDTH, GAME_CONFIG.CANVAS_HEIGHT);
    this.obstacles = new Obstacle();
    this.crocodiles = new Crocodile(
      GAME_CONFIG.CANVAS_WIDTH,
      GAME_CONFIG.CANVAS_HEIGHT
    );

    this.setupLevel();
  }

  private setupLevel(): void {
    if (this.gameMode === GameMode.LEVELS) {
      const level = this.levelManager.getCurrentLevel();
      this.hud.updateLevel(level.level, this.gameMode);
      this.hud.updateDescription(level.description);

      // Setup obstacles based on level
      this.obstacles.clear();
      const gridWidth = Math.floor(
        GAME_CONFIG.CANVAS_WIDTH / GAME_CONFIG.GRID_SIZE
      );
      const gridHeight = Math.floor(
        GAME_CONFIG.CANVAS_HEIGHT / GAME_CONFIG.GRID_SIZE
      );

      switch (level.level) {
        case 1:
          this.obstacles.generateSimpleGrid(gridWidth, gridHeight);
          break;
        case 2:
          this.obstacles.generateGridBlocks(gridWidth, gridHeight);
          break;
        case 3:
          this.obstacles.generateMoreGrid(gridWidth, gridHeight);
          break;
        default:
          if (level.level >= 4) {
            this.obstacles.generateMoreGrid(gridWidth, gridHeight);
          }
          break;
      }

      // Setup crocodiles
      if (level.crocodiles.length > 0) {
        this.crocodiles.spawn(level.crocodiles);
      }
    } else {
      this.hud.updateLevel(1, this.gameMode);
      this.hud.updateDescription("Classic snake game - eat food and grow!");
    }

    // Spawn initial food
    this.spawnFood();
  }

  private setupUIEventListeners(): void {
    document.getElementById("pauseBtn")?.addEventListener("click", () => {
      this.togglePause();
    });

    document.getElementById("backToMenuBtn")?.addEventListener("click", () => {
      this.endGame();
    });

    // Pause screen buttons
    document.getElementById("resumeBtn")?.addEventListener("click", () => {
      this.resume();
    });

    document.getElementById("restartBtn")?.addEventListener("click", () => {
      this.restart();
    });

    document.getElementById("mainMenuBtn")?.addEventListener("click", () => {
      this.endGame();
    });

    // Game over screen buttons
    document.getElementById("playAgainBtn")?.addEventListener("click", () => {
      this.restart();
    });

    document
      .getElementById("backToMenuFromGameOverBtn")
      ?.addEventListener("click", () => {
        this.endGame();
      });

    // Level complete button
    document.getElementById("nextLevelBtn")?.addEventListener("click", () => {
      this.nextLevel();
    });
  }

  private start(): void {
    this.gameState = GameState.PLAYING;
    const speed =
      this.gameMode === GameMode.LEVELS
        ? this.levelManager.getCurrentLevel().speed
        : GAME_CONFIG.DEFAULT_SPEED;

    this.gameLoop = setInterval(() => {
      this.update();
      this.render();
    }, speed);
  }

  private update(): void {
    if (this.gameState !== GameState.PLAYING) return;

    // Update snake
    this.snake.move();

    // Check collisions
    if (this.checkCollisions()) {
      return; // Game over or life lost
    }

    // Check food collision
    const head = this.snake.getHead();
    const eatenFood = this.food.checkCollision(head);

    if (eatenFood) {
      if (eatenFood.type === FoodType.BOMB) {
        this.handleBombFood(head);
        return;
      } else {
        // Normal food
        this.snake.grow();
        this.score += GAME_CONFIG.POINTS_PER_FOOD;
        this.hud.updateScore(this.score);
        this.spawnFood();

        // Check level completion in level mode
        if (this.gameMode === GameMode.LEVELS) {
          const level = this.levelManager.getCurrentLevel();
          if (
            this.score >=
            level.targetScore * this.levelManager.getCurrentLevelNumber()
          ) {
            this.completeLevel();
            return;
          }
        }
      }
    }

    // Update food (for disappearing food)
    this.food.update();

    // Update crocodiles
    this.crocodiles.update(head, this.obstacles.getObstacles());

    // Update explosions
    this.explosions = this.explosions.filter((explosion) => {
      explosion.frame++;
      return explosion.frame < 10;
    });

    // Check if we need to spawn more food
    if (this.food.getItems().length === 0) {
      this.spawnFood();
    }
  }

  private checkCollisions(): boolean {
    const head = this.snake.getHead();

    // Wall collision
    if (
      this.snake.checkWallCollision(
        GAME_CONFIG.CANVAS_WIDTH,
        GAME_CONFIG.CANVAS_HEIGHT
      )
    ) {
      this.loseLife();
      return true;
    }

    // Self collision
    if (this.snake.checkSelfCollision()) {
      this.loseLife();
      return true;
    }

    // Obstacle collision
    if (this.snake.checkObstacleCollision(this.obstacles.getObstacles())) {
      this.loseLife();
      return true;
    }

    // Crocodile collision
    if (this.crocodiles.checkCollision(head)) {
      this.loseLife();
      return true;
    }

    return false;
  }

  private spawnFood(): void {
    const forbiddenPositions = [
      ...this.snake.getBody(),
      ...this.obstacles.getObstacles(),
      ...this.crocodiles.getCrocodiles().map((c) => c.position),
    ];

    const level =
      this.gameMode === GameMode.LEVELS
        ? this.levelManager.getCurrentLevel()
        : null;

    if (level?.hasBombFood && Math.random() < 0.3) {
      // 30% chance for bomb food in levels that have it
      const disappearTime = level.hasDisappearingFood
        ? level.foodDisappearTime
        : undefined;
      this.food.spawnFood(forbiddenPositions, FoodType.BOMB, disappearTime);
    }

    // Always spawn at least one normal food
    const disappearTime = level?.hasDisappearingFood
      ? level.foodDisappearTime
      : undefined;
    this.food.spawnFood(forbiddenPositions, FoodType.NORMAL, disappearTime);
  }

  private handleBombFood(position: Position): void {
    // Create explosion effect
    this.explosions.push({ position: { ...position }, frame: 0 });

    // Lose life
    this.loseLife();
  }

  private loseLife(): void {
    this.lives--;
    this.hud.updateLives(this.lives);

    if (this.lives <= 0) {
      this.gameOver();
    } else {
      // Reset snake position but keep score
      const startPosition = {
        x: Math.floor(GAME_CONFIG.CANVAS_WIDTH / GAME_CONFIG.GRID_SIZE / 2),
        y: Math.floor(GAME_CONFIG.CANVAS_HEIGHT / GAME_CONFIG.GRID_SIZE / 2),
      };
      this.snake.reset(startPosition);

      // Clear food and respawn
      this.food.clear();
      this.spawnFood();
    }
  }

  private completeLevel(): void {
    this.gameState = GameState.LEVEL_COMPLETE;
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }

    // Calculate bonus
    const bonus = GAME_CONFIG.POINTS_PER_LEVEL;
    this.score += bonus;

    // Update UI
    document.getElementById("completedLevel")!.textContent = this.levelManager
      .getCurrentLevelNumber()
      .toString();
    document.getElementById("levelScore")!.textContent = this.score.toString();
    document.getElementById("levelBonus")!.textContent = bonus.toString();

    // Show level complete screen
    this.showLevelCompleteScreen();
  }

  private nextLevel(): void {
    this.hideLevelCompleteScreen();

    if (this.levelManager.nextLevel()) {
      // Setup next level
      this.setupLevel();

      // Reset snake
      const startPosition = {
        x: Math.floor(GAME_CONFIG.CANVAS_WIDTH / GAME_CONFIG.GRID_SIZE / 2),
        y: Math.floor(GAME_CONFIG.CANVAS_HEIGHT / GAME_CONFIG.GRID_SIZE / 2),
      };
      this.snake.reset(startPosition);

      // Clear and respawn food
      this.food.clear();
      this.spawnFood();

      // Restart game loop
      this.start();
    } else {
      // Game completed!
      this.gameOver(true);
    }
  }

  private gameOver(completed: boolean = false): void {
    this.gameState = GameState.GAME_OVER;

    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }

    // Save high score
    const modeString = this.gameMode === GameMode.LEVELS ? "Levels" : "Classic";
    const isNewHighScore = Storage.saveHighScore(
      this.score,
      modeString,
      this.gameMode === GameMode.LEVELS
        ? this.levelManager.getCurrentLevelNumber()
        : undefined
    );

    // Update game over screen
    document.getElementById("finalScore")!.textContent = this.score.toString();
    document.getElementById("levelReached")!.textContent =
      this.gameMode === GameMode.LEVELS
        ? this.levelManager.getCurrentLevelNumber().toString()
        : "1";

    const newHighScoreElement = document.getElementById("newHighScore")!;
    if (isNewHighScore) {
      newHighScoreElement.style.display = "block";
    } else {
      newHighScoreElement.style.display = "none";
    }

    // Show game over screen
    this.showGameOverScreen();
  }

  private changeDirection(direction: Direction): void {
    if (this.gameState === GameState.PLAYING) {
      this.snake.changeDirection(direction);
    }
  }

  private togglePause(): void {
    if (this.gameState === GameState.PLAYING) {
      this.pause();
    } else if (this.gameState === GameState.PAUSED) {
      this.resume();
    }
  }

  private pause(): void {
    this.gameState = GameState.PAUSED;
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
    this.showPauseScreen();
  }

  private resume(): void {
    this.hidePauseScreen();
    this.start();
  }

  private restart(): void {
    // Hide all overlay screens
    this.hidePauseScreen();
    this.hideGameOverScreen();
    this.hideLevelCompleteScreen();

    // Reset game state
    this.score = 0;
    this.lives = GAME_CONFIG.MAX_LIVES;
    this.levelManager.reset();
    this.explosions = [];

    // Update HUD
    this.hud.updateScore(this.score);
    this.hud.updateLives(this.lives);

    // Reset entities
    this.initializeEntities();

    // Start game
    this.start();
  }

  private render(): void {
    // Clear canvas
    this.renderer.clear();

    // Draw grid
    this.renderer.drawGrid();

    // Draw obstacles
    this.renderer.drawObstacles(this.obstacles.getObstacles());

    // Draw crocodiles
    this.renderer.drawCrocodiles(this.crocodiles.getCrocodiles());

    // Draw food
    this.renderer.drawFood(this.food.getItems());

    // Draw snake
    this.renderer.drawSnake(this.snake.getBody());

    // Draw explosions
    this.explosions.forEach((explosion) => {
      this.renderer.drawExplosion(explosion.position, explosion.frame);
    });
  }

  // UI Screen Management
  private showGameScreen(): void {
    document.getElementById("menuScreen")?.classList.remove("active");
    document.getElementById("gameScreen")?.classList.add("active");
  }

  private showPauseScreen(): void {
    document.getElementById("pauseScreen")?.classList.add("active");
  }

  private hidePauseScreen(): void {
    document.getElementById("pauseScreen")?.classList.remove("active");
  }

  private showGameOverScreen(): void {
    document.getElementById("gameOverScreen")?.classList.add("active");
  }

  private hideGameOverScreen(): void {
    document.getElementById("gameOverScreen")?.classList.remove("active");
  }

  private showLevelCompleteScreen(): void {
    document.getElementById("levelCompleteScreen")?.classList.add("active");
  }

  private hideLevelCompleteScreen(): void {
    document.getElementById("levelCompleteScreen")?.classList.remove("active");
  }

  private endGame(): void {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }

    // Hide game screen
    document.getElementById("gameScreen")?.classList.remove("active");
    this.hidePauseScreen();
    this.hideGameOverScreen();
    this.hideLevelCompleteScreen();

    // Call the callback to return to menu
    this.onGameEnd();
  }

  destroy(): void {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }

    if (this.inputHandler) {
      this.inputHandler.destroy();
    }
  }
}
