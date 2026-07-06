import { FASTElement, customElement, html, css, observable, repeat } from '@microsoft/fast-element';
import { ShotLocation, ShotType } from '@hockey-scorekeeper/shared';

interface ShootoutAttempt {
  team: 'home' | 'away';
  round: number;
  shooterJersey: number;
  result: 'goal' | 'save';
  shotType?: ShotType;
  location?: ShotLocation;
}

const shotTypes: ShotType[] = [ShotType.Wrist, ShotType.Slap, ShotType.Tip, ShotType.Rebound];

const template = html<ShootoutMode>`
  <div class="shootout-container">
    <div class="shootout-header">
      <h3>SHOOTOUT</h3>
      <div class="shootout-score">
        <span class="home-score">HOME ${(x) => x.homeShootoutGoals}</span>
        <span class="separator">-</span>
        <span class="away-score">AWAY ${(x) => x.awayShootoutGoals}</span>
      </div>
      <div class="round-info">Round ${(x) => x.currentRound}</div>
    </div>

    <div class="shooting-indicator ${(x) => x.currentShooter}">
      ${(x) => x.currentShooter === 'home' ? 'HOME SHOOTS' : 'AWAY SHOOTS'}
    </div>

    <!-- Step 1: Pick shooter -->
    ${(x) => x.step === 'shooter' ? html`
      <div class="shooter-picker">
        <h4>Select Shooter</h4>
        <div class="jersey-grid">
          ${repeat((x) => x.currentRoster, html<number, ShootoutMode>`
            <button class="jersey-btn" @click="${(x, c) => c.parent.selectShooter(x)}">
              #${(x) => x}
            </button>
          `)}
        </div>
      </div>
    ` : ''}

    <!-- Step 2: Goalie visual (simplified) -->
    ${(x) => x.step === 'shot' ? html`
      <div class="shot-area">
        <p class="shot-instruction">Tap goalie = SAVE, Tap net = GOAL</p>
        <svg viewBox="0 0 200 260" class="goalie-svg">
          <!-- Net -->
          <rect x="10" y="40" width="180" height="200" fill="none" stroke="#fff" stroke-width="1.5" rx="4" opacity="0.6"/>
          <!-- Net zones -->
          <rect class="net-zone" x="10" y="40" width="70" height="80"
            fill="rgba(248,81,73,0.15)" stroke="rgba(248,81,73,0.4)" stroke-width="1"
            @click="${(x) => x.recordResult('goal', ShotLocation.GloveHigh)}"/>
          <rect class="net-zone" x="120" y="40" width="70" height="80"
            fill="rgba(248,81,73,0.15)" stroke="rgba(248,81,73,0.4)" stroke-width="1"
            @click="${(x) => x.recordResult('goal', ShotLocation.BlockerHigh)}"/>
          <rect class="net-zone" x="10" y="170" width="70" height="70"
            fill="rgba(248,81,73,0.15)" stroke="rgba(248,81,73,0.4)" stroke-width="1"
            @click="${(x) => x.recordResult('goal', ShotLocation.GloveLow)}"/>
          <rect class="net-zone" x="120" y="170" width="70" height="70"
            fill="rgba(248,81,73,0.15)" stroke="rgba(248,81,73,0.4)" stroke-width="1"
            @click="${(x) => x.recordResult('goal', ShotLocation.BlockerLow)}"/>
          <rect class="net-zone" x="80" y="180" width="40" height="60"
            fill="rgba(248,81,73,0.15)" stroke="rgba(248,81,73,0.4)" stroke-width="1"
            @click="${(x) => x.recordResult('goal', ShotLocation.FiveHole)}"/>
          <!-- Goalie body -->
          <ellipse class="body-zone" cx="100" cy="60" rx="20" ry="18"
            fill="var(--color-text-secondary, #8b949e)" opacity="0.8"
            @click="${(x) => x.recordResult('save', ShotLocation.GloveHigh)}"/>
          <rect class="body-zone" x="70" y="78" width="60" height="60"
            fill="var(--color-text-secondary, #8b949e)" opacity="0.7" rx="8"
            @click="${(x) => x.recordResult('save', ShotLocation.GloveHigh)}"/>
          <rect class="body-zone" x="40" y="85" width="30" height="40"
            fill="var(--color-text-secondary, #8b949e)" opacity="0.7" rx="6"
            @click="${(x) => x.recordResult('save', ShotLocation.GloveHigh)}"/>
          <rect class="body-zone" x="130" y="85" width="30" height="40"
            fill="var(--color-text-secondary, #8b949e)" opacity="0.7" rx="6"
            @click="${(x) => x.recordResult('save', ShotLocation.BlockerHigh)}"/>
          <rect class="body-zone" x="65" y="140" width="30" height="90"
            fill="var(--color-text-secondary, #8b949e)" opacity="0.6" rx="6"
            @click="${(x) => x.recordResult('save', ShotLocation.GloveLow)}"/>
          <rect class="body-zone" x="105" y="140" width="30" height="90"
            fill="var(--color-text-secondary, #8b949e)" opacity="0.6" rx="6"
            @click="${(x) => x.recordResult('save', ShotLocation.BlockerLow)}"/>
        </svg>
      </div>
    ` : ''}

    <!-- Step 3: Shot type picker after goal -->
    ${(x) => x.step === 'shotType' ? html`
      <div class="shot-type-picker">
        <h4>Shot Type</h4>
        <div class="modal-grid">
          ${repeat(() => shotTypes, html<ShotType, ShootoutMode>`
            <button class="modal-btn" @click="${(x, c) => c.parent.selectShotType(x)}">
              ${(x) => x.toUpperCase()}
            </button>
          `)}
        </div>
      </div>
    ` : ''}

    <!-- Attempts log -->
    <div class="attempts-log">
      ${repeat((x) => x.attempts, html<ShootoutAttempt>`
        <div class="attempt ${(x) => x.result}">
          <span class="attempt-team">${(x) => x.team.toUpperCase()}</span>
          <span class="attempt-shooter">#${(x) => x.shooterJersey}</span>
          <span class="attempt-result">${(x) => x.result.toUpperCase()}</span>
        </div>
      `)}
    </div>

    ${(x) => x.isComplete ? html`
      <div class="winner-display">
        <h3>🏆 ${(x) => x.winner?.toUpperCase()} WINS!</h3>
        <button class="end-btn" @click="${(x) => x.endShootout()}">END SHOOTOUT</button>
      </div>
    ` : ''}
  </div>
`;

const styles = css`
  :host {
    display: block;
  }
  .shootout-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-md, 16px);
    padding: var(--spacing-md, 16px);
  }
  .shootout-header {
    text-align: center;
  }
  .shootout-header h3 {
    color: var(--color-accent-primary, #4fc3f7);
    font-size: var(--font-size-xl, 24px);
    margin-bottom: var(--spacing-xs, 4px);
  }
  .shootout-score {
    font-size: var(--font-size-lg, 18px);
    color: var(--color-text-primary, #f0f6fc);
    display: flex;
    gap: var(--spacing-md, 16px);
  }
  .home-score { color: var(--color-home-team, #4fc3f7); }
  .away-score { color: var(--color-away-team, #f78166); }
  .separator { color: var(--color-text-secondary, #8b949e); }
  .round-info {
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-sm, 12px);
    margin-top: var(--spacing-xs, 4px);
  }
  .shooting-indicator {
    padding: var(--spacing-sm, 8px) var(--spacing-lg, 24px);
    border-radius: var(--border-radius, 6px);
    font-size: var(--font-size-lg, 18px);
    font-weight: bold;
  }
  .shooting-indicator.home {
    background: rgba(79, 195, 247, 0.2);
    color: var(--color-home-team, #4fc3f7);
    border: 2px solid var(--color-home-team, #4fc3f7);
  }
  .shooting-indicator.away {
    background: rgba(247, 129, 102, 0.2);
    color: var(--color-away-team, #f78166);
    border: 2px solid var(--color-away-team, #f78166);
  }
  .shooter-picker {
    width: 100%;
    max-width: 400px;
  }
  .shooter-picker h4 {
    color: var(--color-text-primary, #f0f6fc);
    text-align: center;
    margin-bottom: var(--spacing-sm, 8px);
  }
  .jersey-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: var(--spacing-sm, 8px);
    max-height: 250px;
    overflow-y: auto;
  }
  .jersey-btn {
    padding: var(--spacing-sm, 8px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-primary, #f0f6fc);
    font-size: var(--font-size-lg, 18px);
    font-weight: 600;
    cursor: pointer;
    min-height: 52px;
    touch-action: manipulation;
  }
  .jersey-btn:hover { background: var(--color-accent-primary, #4fc3f7); color: #000; }
  .shot-area {
    width: 100%;
    max-width: 300px;
  }
  .shot-instruction {
    text-align: center;
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-sm, 12px);
    margin-bottom: var(--spacing-sm, 8px);
  }
  .goalie-svg {
    width: 100%;
    height: auto;
  }
  .net-zone, .body-zone {
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .net-zone:hover { opacity: 0.8; }
  .body-zone:hover { opacity: 1; }
  .shot-type-picker {
    width: 100%;
    max-width: 400px;
  }
  .shot-type-picker h4 {
    color: var(--color-text-primary, #f0f6fc);
    text-align: center;
    margin-bottom: var(--spacing-sm, 8px);
  }
  .modal-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-sm, 8px);
  }
  .modal-btn {
    padding: var(--spacing-md, 16px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-primary, #f0f6fc);
    font-size: var(--font-size-lg, 18px);
    font-weight: 600;
    cursor: pointer;
    min-height: 56px;
    touch-action: manipulation;
  }
  .modal-btn:hover { background: var(--color-accent-primary, #4fc3f7); color: #000; }
  .attempts-log {
    width: 100%;
    max-width: 400px;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs, 4px);
  }
  .attempt {
    display: flex;
    gap: var(--spacing-sm, 8px);
    padding: var(--spacing-xs, 4px) var(--spacing-sm, 8px);
    border-radius: var(--border-radius, 6px);
    font-size: var(--font-size-sm, 12px);
  }
  .attempt.goal { background: rgba(63, 185, 80, 0.2); }
  .attempt.save { background: rgba(139, 148, 158, 0.1); }
  .attempt-team { color: var(--color-text-secondary, #8b949e); min-width: 40px; }
  .attempt-shooter { color: var(--color-text-primary, #f0f6fc); font-weight: bold; min-width: 30px; }
  .attempt-result { font-weight: bold; }
  .attempt.goal .attempt-result { color: var(--color-success, #3fb950); }
  .attempt.save .attempt-result { color: var(--color-text-secondary, #8b949e); }
  .winner-display {
    text-align: center;
    padding: var(--spacing-lg, 24px);
  }
  .winner-display h3 {
    color: var(--color-success, #3fb950);
    font-size: var(--font-size-xl, 24px);
    margin-bottom: var(--spacing-md, 16px);
  }
  .end-btn {
    padding: var(--spacing-sm, 8px) var(--spacing-lg, 24px);
    border: none;
    border-radius: var(--border-radius, 6px);
    background: var(--color-accent-primary, #4fc3f7);
    color: #000;
    font-size: var(--font-size-md, 14px);
    font-weight: 600;
    cursor: pointer;
    min-height: 44px;
  }
`;

@customElement({ name: 'shootout-mode', template, styles })
export class ShootoutMode extends FASTElement {
  @observable attempts: ShootoutAttempt[] = [];
  @observable currentShooter: 'home' | 'away' = 'home';
  @observable currentRound: number = 1;
  @observable step: 'shooter' | 'shot' | 'shotType' = 'shooter';
  @observable homeShootoutGoals: number = 0;
  @observable awayShootoutGoals: number = 0;
  @observable isComplete: boolean = false;
  @observable winner: 'home' | 'away' | null = null;
  @observable currentRoster: number[] = [];

  homeRoster: number[] = [];
  awayRoster: number[] = [];

  private selectedShooter: number = 0;
  private pendingResult: 'goal' | 'save' = 'save';
  private pendingLocation: ShotLocation = ShotLocation.GloveHigh;

  connectedCallback(): void {
    super.connectedCallback();
    if (this.homeRoster.length === 0) {
      this.homeRoster = Array.from({ length: 25 }, (_, i) => i + 1);
    }
    if (this.awayRoster.length === 0) {
      this.awayRoster = Array.from({ length: 25 }, (_, i) => i + 1);
    }
    this.currentRoster = [...this.homeRoster];
  }

  selectShooter(jersey: number): void {
    this.selectedShooter = jersey;
    this.step = 'shot';
  }

  recordResult(result: 'goal' | 'save', location: ShotLocation): void {
    this.pendingResult = result;
    this.pendingLocation = location;

    if (result === 'goal') {
      this.step = 'shotType';
    } else {
      this.completeAttempt(undefined);
    }
  }

  selectShotType(shotType: ShotType): void {
    this.completeAttempt(shotType);
  }

  private completeAttempt(shotType?: ShotType): void {
    const attempt: ShootoutAttempt = {
      team: this.currentShooter,
      round: this.currentRound,
      shooterJersey: this.selectedShooter,
      result: this.pendingResult,
      shotType,
      location: this.pendingLocation,
    };

    this.attempts = [...this.attempts, attempt];

    if (this.pendingResult === 'goal') {
      if (this.currentShooter === 'home') {
        this.homeShootoutGoals++;
      } else {
        this.awayShootoutGoals++;
      }
    }

    // Check for winner
    if (this.checkWinner()) {
      return;
    }

    // Advance to next shooter
    this.advanceTurn();
    this.step = 'shooter';
  }

  private advanceTurn(): void {
    if (this.currentShooter === 'home') {
      this.currentShooter = 'away';
      this.currentRoster = [...this.awayRoster];
    } else {
      this.currentShooter = 'home';
      this.currentRound++;
      this.currentRoster = [...this.homeRoster];
    }
  }

  private checkWinner(): boolean {
    const homeAttempts = this.attempts.filter(a => a.team === 'home').length;
    const awayAttempts = this.attempts.filter(a => a.team === 'away').length;

    // In rounds 1-3: check if one team can't catch up
    if (this.currentRound <= 3) {
      const homeLeft = 3 - homeAttempts;
      const awayLeft = 3 - awayAttempts;

      // After both teams shot in a round >= 3
      if (homeAttempts === awayAttempts && homeAttempts >= 3) {
        if (this.homeShootoutGoals !== this.awayShootoutGoals) {
          this.declareWinner();
          return true;
        }
      }

      // Clinch check
      if (homeAttempts === awayAttempts) {
        if (this.homeShootoutGoals > this.awayShootoutGoals + awayLeft) {
          this.declareWinner();
          return true;
        }
        if (this.awayShootoutGoals > this.homeShootoutGoals + homeLeft) {
          this.declareWinner();
          return true;
        }
      }
    } else {
      // Sudden death: after both teams have shot in this round
      if (homeAttempts === awayAttempts && this.homeShootoutGoals !== this.awayShootoutGoals) {
        this.declareWinner();
        return true;
      }
    }

    return false;
  }

  private declareWinner(): void {
    this.isComplete = true;
    this.winner = this.homeShootoutGoals > this.awayShootoutGoals ? 'home' : 'away';
    this.$emit('shootout-complete', {
      winner: this.winner,
      homeGoals: this.homeShootoutGoals,
      awayGoals: this.awayShootoutGoals,
      attempts: this.attempts,
    });
  }

  endShootout(): void {
    this.$emit('shootout-ended', {
      winner: this.winner,
      homeGoals: this.homeShootoutGoals,
      awayGoals: this.awayShootoutGoals,
    });
  }
}
