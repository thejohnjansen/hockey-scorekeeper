import { FASTElement, customElement, html, css, observable, repeat } from '@microsoft/fast-element';

export interface GameSettings {
  periodLengthMinutes: number;
  detailedGoalieTracking: boolean;
  homeStartsSide: 'left' | 'right';
  overtimeEnabled: boolean;
  shootoutEnabled: boolean;
}

const periodOptions = [13, 15, 18, 20];

const template = html<GameSettingsPanel>`
  <div class="settings-panel">
    <h3>Game Settings</h3>

    <div class="setting-group">
      <label class="setting-label">Period Length (minutes)</label>
      <div class="radio-group">
        ${repeat(() => periodOptions, html<number, GameSettingsPanel>`
          <button
            class="radio-btn ${(x, c) => c.parent.periodLength === x ? 'active' : ''}"
            @click="${(x, c) => c.parent.setPeriodLength(x)}"
          >${(x) => x}</button>
        `)}
        <input
          type="number"
          class="custom-input"
          placeholder="Custom"
          min="5"
          max="30"
          .value="${(x) => !periodOptions.includes(x.periodLength) ? x.periodLength.toString() : ''}"
          @change="${(x, c) => x.setPeriodLength(parseInt((c.event.target as HTMLInputElement).value, 10) || 15)}"
        />
      </div>
    </div>

    <div class="setting-group">
      <label class="setting-label">Detailed Goalie Tracking</label>
      <div class="toggle-row">
        <button
          class="toggle-btn ${(x) => x.detailedGoalieTracking ? 'active' : ''}"
          @click="${(x) => x.toggleGoalieTracking()}"
        >
          ${(x) => x.detailedGoalieTracking ? 'ON' : 'OFF'}
        </button>
        <span class="toggle-hint">Track save locations per zone</span>
      </div>
    </div>

    <div class="setting-group">
      <label class="setting-label">Home Team Starts On</label>
      <div class="radio-group">
        <button
          class="radio-btn ${(x) => x.homeStartsSide === 'left' ? 'active' : ''}"
          @click="${(x) => x.setHomeSide('left')}"
        >LEFT</button>
        <button
          class="radio-btn ${(x) => x.homeStartsSide === 'right' ? 'active' : ''}"
          @click="${(x) => x.setHomeSide('right')}"
        >RIGHT</button>
      </div>
    </div>

    <div class="setting-group">
      <label class="setting-label">Overtime</label>
      <button
        class="toggle-btn ${(x) => x.overtimeEnabled ? 'active' : ''}"
        @click="${(x) => x.toggleOvertime()}"
      >
        ${(x) => x.overtimeEnabled ? 'ON' : 'OFF'}
      </button>
    </div>

    ${(x) => x.overtimeEnabled ? html`
      <div class="setting-group">
        <label class="setting-label">Shootout</label>
        <button
          class="toggle-btn ${(x) => x.shootoutEnabled ? 'active' : ''}"
          @click="${(x) => x.toggleShootout()}"
        >
          ${(x) => x.shootoutEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
    ` : ''}

    <button class="start-btn" @click="${(x) => x.applySettings()}">
      START GAME
    </button>
  </div>
`;

const styles = css`
  :host {
    display: block;
  }
  .settings-panel {
    background: var(--color-background-card, #161b22);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius-lg, 12px);
    padding: var(--spacing-lg, 24px);
    max-width: 500px;
    margin: 0 auto;
  }
  h3 {
    color: var(--color-text-primary, #f0f6fc);
    margin-bottom: var(--spacing-lg, 24px);
    text-align: center;
    font-size: var(--font-size-xl, 24px);
  }
  .setting-group {
    margin-bottom: var(--spacing-lg, 24px);
  }
  .setting-label {
    display: block;
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-sm, 12px);
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: var(--spacing-sm, 8px);
  }
  .radio-group {
    display: flex;
    gap: var(--spacing-sm, 8px);
    flex-wrap: wrap;
  }
  .radio-btn {
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-primary, #f0f6fc);
    font-size: var(--font-size-md, 14px);
    cursor: pointer;
    min-height: 44px;
    touch-action: manipulation;
    transition: background 0.15s, border-color 0.15s;
  }
  .radio-btn.active {
    background: var(--color-accent-primary, #4fc3f7);
    color: #000;
    border-color: var(--color-accent-primary, #4fc3f7);
  }
  .custom-input {
    width: 80px;
    padding: var(--spacing-sm, 8px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-primary, #f0f6fc);
    font-size: var(--font-size-md, 14px);
    min-height: 44px;
  }
  .toggle-row {
    display: flex;
    align-items: center;
    gap: var(--spacing-md, 16px);
  }
  .toggle-hint {
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-sm, 12px);
  }
  .toggle-btn {
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-md, 14px);
    font-weight: 600;
    cursor: pointer;
    min-height: 44px;
    min-width: 60px;
    touch-action: manipulation;
    transition: background 0.15s, border-color 0.15s;
  }
  .toggle-btn.active {
    background: var(--color-success, #3fb950);
    color: #fff;
    border-color: var(--color-success, #3fb950);
  }
  .start-btn {
    display: block;
    width: 100%;
    padding: var(--spacing-md, 16px);
    border: none;
    border-radius: var(--border-radius, 6px);
    background: var(--color-success, #3fb950);
    color: #fff;
    font-size: var(--font-size-lg, 18px);
    font-weight: bold;
    cursor: pointer;
    min-height: 56px;
    touch-action: manipulation;
    margin-top: var(--spacing-lg, 24px);
  }
  .start-btn:hover {
    opacity: 0.9;
  }
`;

@customElement({ name: 'game-settings', template, styles })
export class GameSettingsPanel extends FASTElement {
  @observable periodLength: number = 15;
  @observable detailedGoalieTracking: boolean = true;
  @observable homeStartsSide: 'left' | 'right' = 'right';
  @observable overtimeEnabled: boolean = true;
  @observable shootoutEnabled: boolean = true;

  setPeriodLength(minutes: number): void {
    if (minutes >= 5 && minutes <= 30) {
      this.periodLength = minutes;
    }
  }

  toggleGoalieTracking(): void {
    this.detailedGoalieTracking = !this.detailedGoalieTracking;
  }

  setHomeSide(side: 'left' | 'right'): void {
    this.homeStartsSide = side;
  }

  toggleOvertime(): void {
    this.overtimeEnabled = !this.overtimeEnabled;
  }

  toggleShootout(): void {
    this.shootoutEnabled = !this.shootoutEnabled;
  }

  applySettings(): void {
    const settings: GameSettings = {
      periodLengthMinutes: this.periodLength,
      detailedGoalieTracking: this.detailedGoalieTracking,
      homeStartsSide: this.homeStartsSide,
      overtimeEnabled: this.overtimeEnabled,
      shootoutEnabled: this.shootoutEnabled,
    };
    this.$emit('settings-applied', settings);
  }

  getSettings(): GameSettings {
    return {
      periodLengthMinutes: this.periodLength,
      detailedGoalieTracking: this.detailedGoalieTracking,
      homeStartsSide: this.homeStartsSide,
      overtimeEnabled: this.overtimeEnabled,
      shootoutEnabled: this.shootoutEnabled,
    };
  }
}
