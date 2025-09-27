import { GameMode } from "../types";

export class MenuScreen {
  private element: HTMLElement;
  private onModeSelect: (mode: GameMode) => void;

  constructor(onModeSelect: (mode: GameMode) => void) {
    this.onModeSelect = onModeSelect;
    this.element = document.getElementById("menuScreen")!;
    this.setupEventListeners();
    this.updateHighScores();
  }

  private setupEventListeners(): void {
    document.getElementById("classicModeBtn")?.addEventListener("click", () => {
      this.onModeSelect(GameMode.CLASSIC);
    });

    document.getElementById("levelModeBtn")?.addEventListener("click", () => {
      console.log("Level Mode Button Clicked");
      this.onModeSelect(GameMode.LEVELS);
    });

    document.getElementById("settingsBtn")?.addEventListener("click", () => {
      // TODO: Implement settings screen
      alert("Settings coming soon!");
    });
  }

  show(): void {
    this.element.classList.add("active");
    this.updateHighScores();
  }

  hide(): void {
    this.element.classList.remove("active");
  }

  private updateHighScores(): void {
    // TODO: Implement high scores display
    const highScoresList = document.getElementById("highScoresList");
    if (highScoresList) {
      highScoresList.innerHTML = "<p>No scores yet</p>";
    }
  }
}
