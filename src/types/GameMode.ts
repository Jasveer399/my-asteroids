export enum GameMode {
  CLASSIC = "CLASSIC",
  LEVELS = "LEVELS",
}

export interface GameSettings {
  mode: GameMode;
  startingLevel: number;
  lives: number;
  speed: number;
  soundEnabled: boolean;
}
