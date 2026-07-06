import { FASTElement, customElement, html, css, observable, repeat } from '@microsoft/fast-element';
import { PenaltyType } from '@hockey-scorekeeper/shared';

export interface ActivePenalty {
  id: string;
  team: 'home' | 'away';
  jersey: number;
  duration: 2 | 4 | 5 | 10;
  penaltyType: PenaltyType;
  remainingMs: number;
  startGameTimeMs: number;
  isMajor: boolean;
}

const penaltyTypeLabels: Record<PenaltyType, string> = {
  [PenaltyType.Tripping]: 'Tripping',
  [PenaltyType.Hooking]: 'Hooking',
  [PenaltyType.Slashing]: 'Slashing',
  [PenaltyType.CrossChecking]: 'Cross-checking',
  [PenaltyType.Roughing]: 'Roughing',
  [PenaltyType.HighSticking]: 'High-sticking',
  [PenaltyType.Interference]: 'Interference',
  [PenaltyType.Boarding]: 'Boarding',
  [PenaltyType.Holding]: 'Holding',
  [PenaltyType.DelayOfGame]: 'Delay of Game',
  [PenaltyType.Other]: 'Other',
};

const penaltyTypes = Object.values(PenaltyType);

const template = html<PenaltyTracker>`
  <!-- Active penalties display -->
  <div class="penalty-list">
    <h4 class="section-title">Active Penalties</h4>
    ${(x) => x.activePenalties.length === 0 ? html`
      <p class="empty-text">No active penalties</p>
    ` : ''}
    ${repeat((x) => x.activePenalties, html<ActivePenalty, PenaltyTracker>`
      <div class="penalty-item ${(x) => x.team}">
        <span class="penalty-jersey">#${(x) => x.jersey}</span>
        <span class="penalty-team">${(x) => x.team.toUpperCase()}</span>
        <span class="penalty-time">${(x, c) => c.parent.formatPenaltyTime(x.remainingMs)}</span>
        <span class="penalty-type">${(x) => penaltyTypeLabels[x.penaltyType]}</span>
        ${(x) => x.isMajor ? html`<span class="major-badge">MAJ</span>` : ''}
      </div>
    `)}
  </div>

  <!-- Penalty input modal -->
  ${(x) => x.showInput ? html`
    <div class="modal-overlay">
      <div class="modal penalty-modal">
        <!-- Step 1: Jersey number -->
        ${(x) => x.inputStep === 1 ? html`
          <h3>Penalty — Jersey #</h3>
          <div class="numpad">
            ${repeat(() => [1, 2, 3, 4, 5, 6, 7, 8, 9, 0], html<number, PenaltyTracker>`
              <button class="numpad-btn" @click="${(x, c) => c.parent.appendDigit(x)}">${(x) => x}</button>
            `)}
            <button class="numpad-btn clear-btn" @click="${(x) => x.clearDigits()}">CLR</button>
            <button class="numpad-btn next-btn" @click="${(x) => x.nextStep()}"
              ?disabled="${(x) => x.inputJersey === ''}">→</button>
          </div>
          <div class="jersey-preview">${(x) => x.inputJersey || '—'}</div>
          <button class="cancel-btn" @click="${(x) => x.cancelInput()}">Cancel</button>
        ` : ''}

        <!-- Step 2: Team -->
        ${(x) => x.inputStep === 2 ? html`
          <h3>Penalty — Team</h3>
          <div class="team-toggle">
            <button class="team-btn home" @click="${(x) => x.selectTeam('home')}">HOME</button>
            <button class="team-btn away" @click="${(x) => x.selectTeam('away')}">AWAY</button>
          </div>
          <button class="cancel-btn" @click="${(x) => x.cancelInput()}">Cancel</button>
        ` : ''}

        <!-- Step 3: Duration -->
        ${(x) => x.inputStep === 3 ? html`
          <h3>Penalty — Duration</h3>
          <div class="duration-grid">
            <button class="duration-btn" @click="${(x) => x.selectDuration(2)}">2 MIN</button>
            <button class="duration-btn" @click="${(x) => x.selectDuration(4)}">4 MIN</button>
            <button class="duration-btn major" @click="${(x) => x.selectDuration(5)}">5 MIN (Major)</button>
            <button class="duration-btn" @click="${(x) => x.selectDuration(10)}">10 MIN</button>
          </div>
          <button class="cancel-btn" @click="${(x) => x.cancelInput()}">Cancel</button>
        ` : ''}

        <!-- Step 4: Penalty type -->
        ${(x) => x.inputStep === 4 ? html`
          <h3>Penalty — Type</h3>
          <div class="penalty-type-list">
            ${repeat(() => penaltyTypes, html<PenaltyType, PenaltyTracker>`
              <button class="penalty-type-btn" @click="${(x, c) => c.parent.selectPenaltyType(x)}">
                ${(x) => penaltyTypeLabels[x]}
              </button>
            `)}
          </div>
          <button class="cancel-btn" @click="${(x) => x.cancelInput()}">Cancel</button>
        ` : ''}
      </div>
    </div>
  ` : ''}
`;

const styles = css`
  :host {
    display: block;
  }
  .penalty-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs, 4px);
  }
  .section-title {
    font-size: var(--font-size-sm, 12px);
    color: var(--color-text-secondary, #8b949e);
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: var(--spacing-xs, 4px);
  }
  .empty-text {
    font-size: var(--font-size-sm, 12px);
    color: var(--color-text-secondary, #8b949e);
    font-style: italic;
  }
  .penalty-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm, 8px);
    padding: var(--spacing-xs, 4px) var(--spacing-sm, 8px);
    background: var(--color-background-hover, #21262d);
    border-radius: var(--border-radius, 6px);
    font-size: var(--font-size-sm, 12px);
  }
  .penalty-item.home {
    border-left: 3px solid var(--color-home-team, #4fc3f7);
  }
  .penalty-item.away {
    border-left: 3px solid var(--color-away-team, #f78166);
  }
  .penalty-jersey {
    font-weight: bold;
    color: var(--color-text-primary, #f0f6fc);
    min-width: 28px;
  }
  .penalty-team {
    color: var(--color-text-secondary, #8b949e);
    min-width: 40px;
  }
  .penalty-time {
    font-weight: bold;
    color: var(--color-warning, #d29922);
    font-variant-numeric: tabular-nums;
    min-width: 36px;
  }
  .penalty-type {
    color: var(--color-text-secondary, #8b949e);
    flex: 1;
  }
  .major-badge {
    background: var(--color-danger, #f85149);
    color: #fff;
    font-size: 10px;
    padding: 2px 4px;
    border-radius: 3px;
    font-weight: bold;
  }
  .modal-overlay {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }
  .modal {
    background: var(--color-background-card, #161b22);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius-lg, 12px);
    padding: var(--spacing-lg, 24px);
    max-width: 400px;
    width: 90%;
  }
  .modal h3 {
    color: var(--color-text-primary, #f0f6fc);
    margin-bottom: var(--spacing-md, 16px);
    text-align: center;
  }
  .numpad {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--spacing-sm, 8px);
  }
  .numpad-btn {
    padding: var(--spacing-md, 16px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-primary, #f0f6fc);
    font-size: var(--font-size-xl, 24px);
    font-weight: bold;
    cursor: pointer;
    min-height: 56px;
    touch-action: manipulation;
  }
  .numpad-btn:hover { background: var(--color-accent-primary, #4fc3f7); color: #000; }
  .numpad-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .clear-btn { font-size: var(--font-size-md, 14px); }
  .next-btn { background: var(--color-success, #3fb950); color: #fff; font-size: var(--font-size-lg, 18px); }
  .jersey-preview {
    text-align: center;
    font-size: 36px;
    font-weight: bold;
    color: var(--color-text-primary, #f0f6fc);
    padding: var(--spacing-md, 16px);
  }
  .team-toggle {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-md, 16px);
  }
  .team-btn {
    padding: var(--spacing-lg, 24px);
    border: 2px solid var(--color-border, #30363d);
    border-radius: var(--border-radius-lg, 12px);
    font-size: var(--font-size-xl, 24px);
    font-weight: bold;
    cursor: pointer;
    min-height: 80px;
    touch-action: manipulation;
  }
  .team-btn.home {
    background: rgba(79, 195, 247, 0.2);
    color: var(--color-home-team, #4fc3f7);
    border-color: var(--color-home-team, #4fc3f7);
  }
  .team-btn.away {
    background: rgba(247, 129, 102, 0.2);
    color: var(--color-away-team, #f78166);
    border-color: var(--color-away-team, #f78166);
  }
  .duration-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-sm, 8px);
  }
  .duration-btn {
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
  .duration-btn:hover { background: var(--color-accent-primary, #4fc3f7); color: #000; }
  .duration-btn.major { border-color: var(--color-danger, #f85149); color: var(--color-danger, #f85149); }
  .penalty-type-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs, 4px);
    max-height: 350px;
    overflow-y: auto;
  }
  .penalty-type-btn {
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-primary, #f0f6fc);
    font-size: var(--font-size-md, 14px);
    cursor: pointer;
    text-align: left;
    min-height: 44px;
    touch-action: manipulation;
  }
  .penalty-type-btn:hover { background: var(--color-accent-primary, #4fc3f7); color: #000; }
  .cancel-btn {
    display: block;
    width: 100%;
    margin-top: var(--spacing-md, 16px);
    padding: var(--spacing-sm, 8px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: transparent;
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-md, 14px);
    cursor: pointer;
  }
`;

@customElement({ name: 'penalty-tracker', template, styles })
export class PenaltyTracker extends FASTElement {
  @observable activePenalties: ActivePenalty[] = [];
  @observable showInput: boolean = false;
  @observable inputStep: number = 1;
  @observable inputJersey: string = '';

  private inputTeam: 'home' | 'away' = 'home';
  private inputDuration: 2 | 4 | 5 | 10 = 2;
  private tickInterval: number | null = null;
  private nextId: number = 1;

  connectedCallback(): void {
    super.connectedCallback();
    this.tickInterval = window.setInterval(() => this.tickPenalties(), 1000);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.tickInterval !== null) {
      clearInterval(this.tickInterval);
    }
  }

  openPenaltyInput(): void {
    this.showInput = true;
    this.inputStep = 1;
    this.inputJersey = '';
  }

  cancelInput(): void {
    this.showInput = false;
    this.inputStep = 1;
    this.inputJersey = '';
  }

  appendDigit(digit: number): void {
    if (this.inputJersey.length < 2) {
      this.inputJersey = this.inputJersey + digit.toString();
    }
  }

  clearDigits(): void {
    this.inputJersey = '';
  }

  nextStep(): void {
    if (this.inputStep === 1 && this.inputJersey !== '') {
      this.inputStep = 2;
    }
  }

  selectTeam(team: 'home' | 'away'): void {
    this.inputTeam = team;
    this.inputStep = 3;
  }

  selectDuration(duration: 2 | 4 | 5 | 10): void {
    this.inputDuration = duration;
    this.inputStep = 4;
  }

  selectPenaltyType(penaltyType: PenaltyType): void {
    const penalty: ActivePenalty = {
      id: `pen-${this.nextId++}`,
      team: this.inputTeam,
      jersey: parseInt(this.inputJersey, 10),
      duration: this.inputDuration,
      penaltyType,
      remainingMs: this.inputDuration * 60 * 1000,
      startGameTimeMs: Date.now(),
      isMajor: this.inputDuration === 5,
    };

    this.activePenalties = [...this.activePenalties, penalty];
    this.showInput = false;
    this.inputStep = 1;
    this.inputJersey = '';

    this.$emit('penalty-added', {
      team: penalty.team,
      jersey: penalty.jersey,
      duration: penalty.duration,
      penaltyType: penalty.penaltyType,
      timestamp: new Date().toISOString(),
    });
  }

  /** Called when a power play goal is scored. Expire the shortest minor penalty for the team. */
  expirePenaltyOnGoal(team: 'home' | 'away'): ActivePenalty | null {
    // Find minors (non-5-min) for this team, sorted by remaining time
    const minors = this.activePenalties
      .filter(p => p.team === team && !p.isMajor)
      .sort((a, b) => a.remainingMs - b.remainingMs);

    if (minors.length === 0) return null;

    const toExpire = minors[0];
    this.activePenalties = this.activePenalties.filter(p => p.id !== toExpire.id);
    return toExpire;
  }

  getActiveMinorsForTeam(team: 'home' | 'away'): ActivePenalty[] {
    return this.activePenalties.filter(p => p.team === team && !p.isMajor);
  }

  formatPenaltyTime(ms: number): string {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  /** Tick penalty timers (called from parent based on game timer running state) */
  tickFromGameTimer(elapsedMs: number): void {
    let changed = false;
    const updated = this.activePenalties.map(p => {
      const remaining = p.remainingMs - elapsedMs;
      if (remaining !== p.remainingMs) changed = true;
      return { ...p, remainingMs: Math.max(0, remaining) };
    });

    if (changed) {
      // Remove expired
      this.activePenalties = updated.filter(p => p.remainingMs > 0);
    }
  }

  private tickPenalties(): void {
    // Internal tick — only used when game timer is synced externally
    // Penalties tick via tickFromGameTimer called by parent
  }
}
