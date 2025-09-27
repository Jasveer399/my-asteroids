export const GAME_CONFIG = {
  GRID_SIZE: 20,
  CANVAS_WIDTH: 600,
  CANVAS_HEIGHT: 600,
  DEFAULT_SPEED: 150,
  POINTS_PER_FOOD: 10,
  POINTS_PER_LEVEL: 100,
  MAX_LIVES: 3,
  FOOD_DISAPPEAR_WARNING: 2000, // 2 seconds before disappearing
  CROCODILE_MOVE_INTERVAL: 3000, // 3 seconds
};

export const COLORS = {
  BACKGROUND: "#2d3748",
  GRID: "#4a5568",
  SNAKE_HEAD: "#45b7af",
  SNAKE_BODY: "#4ecdc4",
  FOOD_NORMAL: "#ff6b6b",
  FOOD_BOMB: "#ff6b6b", // Same color to trick player
  OBSTACLE: "#8b4513",
  CROCODILE: "#228b22",
};
