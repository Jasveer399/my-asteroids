export class HUD {
  private scoreElement: HTMLElement;
  private levelElement: HTMLElement;
  private livesElement: HTMLElement;
  private descriptionElement: HTMLElement;

  constructor() {
    this.scoreElement = document.getElementById("currentScore")!;
    this.levelElement = document.getElementById("levelInfo")!;
    this.livesElement = document.getElementById("lives")!;
    this.descriptionElement = document.getElementById("levelDescription")!;
  }

  updateScore(score: number): void {
    this.scoreElement.textContent = score.toString();
  }

  updateLevel(level: number, mode: string): void {
    if (mode === "LEVELS") {
      this.levelElement.textContent = `Level ${level}`;
    } else {
      this.levelElement.textContent = "Classic Mode";
    }
  }

  updateLives(lives: number): void {
    this.livesElement.textContent = lives.toString();
  }

  updateDescription(description: string): void {
    this.descriptionElement.textContent = description;
  }
}
