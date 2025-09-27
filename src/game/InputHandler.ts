import { Direction } from "../types";

export class InputHandler {
  private keyStates: Set<string> = new Set();
  private onDirectionChange: (direction: Direction) => void;
  private onPause: () => void;

  constructor(
    onDirectionChange: (direction: Direction) => void,
    onPause: () => void
  ) {
    this.onDirectionChange = onDirectionChange;
    this.onPause = onPause;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    document.addEventListener("keydown", this.handleKeyDown.bind(this));
    document.addEventListener("keyup", this.handleKeyUp.bind(this));
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();

    if (this.keyStates.has(key)) return; // Prevent key repeat
    this.keyStates.add(key);

    switch (key) {
      case "w":
      case "arrowup":
        this.onDirectionChange(Direction.UP);
        event.preventDefault();
        break;
      case "s":
      case "arrowdown":
        this.onDirectionChange(Direction.DOWN);
        event.preventDefault();
        break;
      case "a":
      case "arrowleft":
        this.onDirectionChange(Direction.LEFT);
        event.preventDefault();
        break;
      case "d":
      case "arrowright":
        this.onDirectionChange(Direction.RIGHT);
        event.preventDefault();
        break;
      case " ":
      case "escape":
        this.onPause();
        event.preventDefault();
        break;
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    this.keyStates.delete(key);
  }

  destroy(): void {
    document.removeEventListener("keydown", this.handleKeyDown.bind(this));
    document.removeEventListener("keyup", this.handleKeyUp.bind(this));
  }
}
