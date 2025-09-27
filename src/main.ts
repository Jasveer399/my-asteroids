import "./styles/main.css";
import { Game } from "./game/Game";
import { MenuScreen } from "./ui/MenuScreen";
import { GameMode } from "./types";

class App {
  private game: Game | null = null;
  private menuScreen: MenuScreen;

  constructor() {
    this.menuScreen = new MenuScreen(this.onModeSelect.bind(this));
    this.showMenu();
  }

  private onModeSelect(mode: GameMode): void {
    this.hideMenu();
    this.startGame(mode);
  }

  private startGame(mode: GameMode): void {
    if (this.game) {
      this.game.destroy();
    }

    this.game = new Game(mode, () => {
      this.showMenu();
    });
  }

  private showMenu(): void {
    this.menuScreen.show();
    if (this.game) {
      this.game.destroy();
      this.game = null;
    }
  }

  private hideMenu(): void {
    this.menuScreen.hide();
  }
}

// Initialize the app
new App();
