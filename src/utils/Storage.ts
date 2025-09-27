interface HighScore {
  score: number;
  mode: string;
  level?: number;
  date: string;
}

export class Storage {
  private static readonly HIGH_SCORES_KEY = "snakeHighScores";
  private static readonly SETTINGS_KEY = "snakeSettings";

  static saveHighScore(score: number, mode: string, level?: number): boolean {
    const highScores = this.getHighScores();
    const newScore: HighScore = {
      score,
      mode,
      level,
      date: new Date().toLocaleDateString(),
    };

    highScores.push(newScore);
    highScores.sort((a, b) => b.score - a.score);

    // Keep only top 10
    const topScores = highScores.slice(0, 10);
    localStorage.setItem(this.HIGH_SCORES_KEY, JSON.stringify(topScores));

    return topScores[0] === newScore; // Return true if it's a new high score
  }

  static getHighScores(): HighScore[] {
    const scores = localStorage.getItem(this.HIGH_SCORES_KEY);
    return scores ? JSON.parse(scores) : [];
  }

  static getHighScore(mode: string): number {
    const scores = this.getHighScores();
    const modeScores = scores.filter((s) => s.mode === mode);
    return modeScores.length > 0 ? modeScores[0].score : 0;
  }

  static saveSettings(settings: any): void {
    localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
  }

  static getSettings(): any {
    const settings = localStorage.getItem(this.SETTINGS_KEY);
    return settings
      ? JSON.parse(settings)
      : {
          soundEnabled: true,
          difficulty: "normal",
        };
  }
}
