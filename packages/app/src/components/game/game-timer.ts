import { FASTElement, customElement, html, css, observable, attr } from '@microsoft/fast-element';

const template = html<GameTimer>`
  <div class="timer-container ${(x) => x.isRunning ? 'running' : ''}">
    <div class="period-display">
      <span class="period-label">Period</span>
      <span class="period-number">${(x) => x.periodLabel}</span>
    </div>
    <div class="time-display">
      ${(x) => x.isRunning ? html`<span class="running-indicator"></span>` : ''}
      <span class="time">${(x) => x.formattedTime}</span>
    </div>
    <div class="controls">
      <button
        class="btn btn-start ${(x) => x.isRunning ? 'btn-stop' : ''}"
        @click="${(x) => x.toggleTimer()}"
        ?disabled="${(x) => x.periodEnded}"
      >
        ${(x) => x.isRunning ? 'STOP' : 'START'}
      </button>
      <button
        class="btn btn-reset"
        @click="${(x) => x.resetTimer()}"
        ?disabled="${(x) => x.isRunning}"
      >
        RESET
      </button>
      <button
        class="btn btn-end-period"
        @click="${(x) => x.endPeriod()}"
        ?disabled="${(x) => x.isRunning}"
      >
        END PERIOD
      </button>
      ${(x) => x.currentPeriod >= 3 ? html`
        <button
          class="btn btn-end-game"
          @click="${(x) => x.endGame()}"
          ?disabled="${(x) => x.isRunning}"
        >
          END GAME
        </button>
      ` : ''}
    </div>
  </div>
`;

const styles = css`
  :host {
    display: block;
  }
  .timer-container {
    display: flex;
    align-items: center;
    gap: var(--spacing-lg, 24px);
    padding: var(--spacing-md, 16px) var(--spacing-lg, 24px);
    background: var(--color-background-card, #161b22);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius-lg, 12px);
    transition: border-color 0.3s;
  }
  .timer-container.running {
    border-color: var(--color-success, #3fb950);
    box-shadow: 0 0 12px rgba(63, 185, 80, 0.2);
  }
  .period-display {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .period-label {
    font-size: var(--font-size-sm, 12px);
    color: var(--color-text-secondary, #8b949e);
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .period-number {
    font-size: var(--font-size-xl, 24px);
    font-weight: bold;
    color: var(--color-text-primary, #f0f6fc);
  }
  .time-display {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm, 8px);
  }
  .running-indicator {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--color-success, #3fb950);
    animation: pulse 1s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
  .time {
    font-size: 48px;
    font-weight: bold;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-primary, #f0f6fc);
    min-width: 160px;
    text-align: center;
  }
  .controls {
    display: flex;
    gap: var(--spacing-sm, 8px);
    flex-wrap: wrap;
  }
  .btn {
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    border: none;
    border-radius: var(--border-radius, 6px);
    font-size: var(--font-size-md, 14px);
    font-weight: 600;
    cursor: pointer;
    min-height: 44px;
    min-width: 80px;
    touch-action: manipulation;
    transition: background 0.15s, opacity 0.15s;
  }
  .btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .btn-start {
    background: var(--color-success, #3fb950);
    color: #fff;
  }
  .btn-start.btn-stop {
    background: var(--color-danger, #f85149);
  }
  .btn-reset {
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-primary, #f0f6fc);
    border: 1px solid var(--color-border, #30363d);
  }
  .btn-end-period {
    background: var(--color-warning, #d29922);
    color: #fff;
  }
  .btn-end-game {
    background: var(--color-danger, #f85149);
    color: #fff;
  }
`;

const STORAGE_KEY = 'hockey-timer-state';

interface TimerState {
  remainingMs: number;
  currentPeriod: number;
  periodLengthMinutes: number;
  isRunning: boolean;
  periodEnded: boolean;
  lastTick: number | null;
}

@customElement({ name: 'game-timer', template, styles })
export class GameTimer extends FASTElement {
  @attr({ attribute: 'period-length' }) periodLengthMinutes: number = 15;

  @observable isRunning: boolean = false;
  @observable currentPeriod: number = 1;
  @observable remainingMs: number = 15 * 60 * 1000;
  @observable periodEnded: boolean = false;

  private intervalId: number | null = null;
  private lastTick: number = 0;

  get formattedTime(): string {
    const totalSeconds = Math.max(0, Math.ceil(this.remainingMs / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  get periodLabel(): string {
    if (this.currentPeriod <= 3) return `${this.currentPeriod}`;
    return 'OT';
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.loadState();
    if (this.isRunning) {
      this.startInterval();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopInterval();
  }

  toggleTimer(): void {
    if (this.isRunning) {
      this.stopTimer();
    } else {
      this.startTimer();
    }
  }

  startTimer(): void {
    if (this.periodEnded || this.remainingMs <= 0) return;
    this.isRunning = true;
    this.lastTick = Date.now();
    this.startInterval();
    this.saveState();
  }

  stopTimer(): void {
    this.isRunning = false;
    this.stopInterval();
    this.saveState();
  }

  resetTimer(): void {
    this.remainingMs = this.periodLengthMinutes * 60 * 1000;
    this.periodEnded = false;
    this.saveState();
  }

  endPeriod(): void {
    this.stopTimer();
    this.periodEnded = true;
    const prevPeriod = this.currentPeriod;
    this.currentPeriod++;
    this.remainingMs = this.periodLengthMinutes * 60 * 1000;
    this.periodEnded = false;
    this.saveState();

    this.$emit('period-change', {
      previousPeriod: prevPeriod,
      newPeriod: this.currentPeriod,
    });
  }

  endGame(): void {
    this.stopTimer();
    this.$emit('game-end', { finalPeriod: this.currentPeriod });
  }

  setPeriodLength(minutes: number): void {
    this.periodLengthMinutes = minutes;
    if (!this.isRunning && !this.periodEnded) {
      this.remainingMs = minutes * 60 * 1000;
    }
    this.saveState();
  }

  private startInterval(): void {
    this.stopInterval();
    this.lastTick = Date.now();
    this.intervalId = window.setInterval(() => this.tick(), 100);
  }

  private stopInterval(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private tick(): void {
    const now = Date.now();
    const elapsed = now - this.lastTick;
    this.lastTick = now;
    this.remainingMs = Math.max(0, this.remainingMs - elapsed);

    if (this.remainingMs <= 0) {
      this.remainingMs = 0;
      this.stopTimer();
      this.periodEnded = true;
      this.$emit('period-time-expired', { period: this.currentPeriod });
    }
    this.saveState();
  }

  private saveState(): void {
    const state: TimerState = {
      remainingMs: this.remainingMs,
      currentPeriod: this.currentPeriod,
      periodLengthMinutes: this.periodLengthMinutes,
      isRunning: this.isRunning,
      periodEnded: this.periodEnded,
      lastTick: this.isRunning ? this.lastTick : null,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  private loadState(): void {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      this.remainingMs = this.periodLengthMinutes * 60 * 1000;
      return;
    }
    try {
      const state: TimerState = JSON.parse(raw);
      this.currentPeriod = state.currentPeriod;
      this.periodLengthMinutes = state.periodLengthMinutes;
      this.periodEnded = state.periodEnded;

      if (state.isRunning && state.lastTick) {
        // Account for time elapsed while page was closed
        const elapsed = Date.now() - state.lastTick;
        this.remainingMs = Math.max(0, state.remainingMs - elapsed);
        if (this.remainingMs <= 0) {
          this.remainingMs = 0;
          this.isRunning = false;
          this.periodEnded = true;
        } else {
          this.isRunning = true;
        }
      } else {
        this.remainingMs = state.remainingMs;
        this.isRunning = false;
      }
    } catch {
      this.remainingMs = this.periodLengthMinutes * 60 * 1000;
    }
  }
}
