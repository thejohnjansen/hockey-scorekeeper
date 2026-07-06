import { FASTElement, customElement, html, css, observable, repeat } from '@microsoft/fast-element';
import { ShotLocation, ShotType } from '@hockey-scorekeeper/shared';

// Zone definitions for SVG hit areas
export type GoalieZone = 'glove' | 'blocker' | 'chest' | 'pads' | 'five-hole';
export type NetZone = 'glove-high' | 'blocker-high' | 'glove-low' | 'blocker-low' | 'five-hole-net';

interface ZoneTap {
  type: 'save' | 'goal';
  zone: GoalieZone | NetZone;
  location: ShotLocation;
}

const zoneToLocation: Record<string, ShotLocation> = {
  'glove': ShotLocation.GloveHigh,
  'blocker': ShotLocation.BlockerHigh,
  'chest': ShotLocation.GloveHigh,
  'pads': ShotLocation.GloveLow,
  'five-hole': ShotLocation.FiveHole,
  'glove-high': ShotLocation.GloveHigh,
  'blocker-high': ShotLocation.BlockerHigh,
  'glove-low': ShotLocation.GloveLow,
  'blocker-low': ShotLocation.BlockerLow,
  'five-hole-net': ShotLocation.FiveHole,
};

const shotTypes: ShotType[] = [ShotType.Wrist, ShotType.Slap, ShotType.Tip, ShotType.Rebound];

const template = html<GoalieScoring>`
  <div class="goalie-container ${(x) => x.flipped ? 'flipped' : ''}">
    <div class="goalie-side away-side">
      <div class="side-label">${(x) => x.flipped ? '← HOME shoots' : 'AWAY shoots →'}</div>
      <div class="goalie-visual" data-side="away">
        ${(x) => x.awayGoaliePulled ? html`
          <div class="empty-net" @click="${(x) => x.handleEmptyNetTap('away')}">
            <svg viewBox="0 0 200 180" class="net-svg">
              <rect x="20" y="20" width="160" height="140" fill="none" stroke="#fff" stroke-width="2" rx="4"/>
              <line x1="20" y1="20" x2="100" y2="0" stroke="#fff" stroke-width="1" opacity="0.5"/>
              <line x1="180" y1="20" x2="100" y2="0" stroke="#fff" stroke-width="1" opacity="0.5"/>
              <!-- Net mesh -->
              ${repeat(() => [40, 60, 80, 100, 120, 140, 160], html`
                <line x1="${(v) => v}" y1="20" x2="${(v) => v}" y2="160" stroke="#fff" stroke-width="0.5" opacity="0.3"/>
              `)}
              ${repeat(() => [40, 60, 80, 100, 120, 140], html`
                <line x1="20" y1="${(v) => v}" x2="180" y2="${(v) => v}" stroke="#fff" stroke-width="0.5" opacity="0.3"/>
              `)}
              <text x="100" y="100" text-anchor="middle" fill="#f85149" font-size="16" font-weight="bold">EMPTY NET</text>
            </svg>
          </div>
        ` : html`
          <div class="goalie-figure">
            <svg viewBox="0 0 200 260" class="goalie-svg" data-team="away">
              <!-- Net behind goalie -->
              <rect x="10" y="40" width="180" height="200" fill="none" stroke="#fff" stroke-width="1.5" rx="4" opacity="0.6"/>
              <!-- Net mesh -->
              ${repeat(() => [30, 50, 70, 90, 110, 130, 150, 170], html`
                <line x1="${(v) => v}" y1="40" x2="${(v) => v}" y2="240" stroke="#fff" stroke-width="0.3" opacity="0.2"/>
              `)}
              ${repeat(() => [60, 80, 100, 120, 140, 160, 180, 200, 220], html`
                <line x1="10" y1="${(v) => v}" x2="190" y2="${(v) => v}" stroke="#fff" stroke-width="0.3" opacity="0.2"/>
              `)}

              <!-- NET ZONES (goal areas) -->
              <rect class="net-zone" data-zone="glove-high" x="10" y="40" width="70" height="80"
                fill="rgba(248,81,73,0.1)" stroke="rgba(248,81,73,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('away', 'glove-high', 'goal')}"/>
              <rect class="net-zone" data-zone="blocker-high" x="120" y="40" width="70" height="80"
                fill="rgba(248,81,73,0.1)" stroke="rgba(248,81,73,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('away', 'blocker-high', 'goal')}"/>
              <rect class="net-zone" data-zone="glove-low" x="10" y="170" width="70" height="70"
                fill="rgba(248,81,73,0.1)" stroke="rgba(248,81,73,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('away', 'glove-low', 'goal')}"/>
              <rect class="net-zone" data-zone="blocker-low" x="120" y="170" width="70" height="70"
                fill="rgba(248,81,73,0.1)" stroke="rgba(248,81,73,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('away', 'blocker-low', 'goal')}"/>
              <rect class="net-zone" data-zone="five-hole-net" x="80" y="180" width="40" height="60"
                fill="rgba(248,81,73,0.1)" stroke="rgba(248,81,73,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('away', 'five-hole-net', 'goal')}"/>

              <!-- GOALIE BODY ZONES (save areas) -->
              <!-- Helmet -->
              <ellipse class="body-zone" data-zone="chest" cx="100" cy="60" rx="20" ry="18"
                fill="var(--color-away-team, #f78166)" opacity="0.8"
                @click="${(x) => x.handleZoneTap('away', 'chest', 'save')}"/>
              <!-- Chest/Body -->
              <rect class="body-zone" data-zone="chest" x="70" y="78" width="60" height="60"
                fill="var(--color-away-team, #f78166)" opacity="0.7" rx="8"
                @click="${(x) => x.handleZoneTap('away', 'chest', 'save')}"/>
              <!-- Glove (left side from goalie perspective) -->
              <rect class="body-zone" data-zone="glove" x="40" y="85" width="30" height="40"
                fill="var(--color-away-team, #f78166)" opacity="0.7" rx="6"
                @click="${(x) => x.handleZoneTap('away', 'glove', 'save')}"/>
              <!-- Blocker (right side from goalie perspective) -->
              <rect class="body-zone" data-zone="blocker" x="130" y="85" width="30" height="40"
                fill="var(--color-away-team, #f78166)" opacity="0.7" rx="6"
                @click="${(x) => x.handleZoneTap('away', 'blocker', 'save')}"/>
              <!-- Pads -->
              <rect class="body-zone" data-zone="pads" x="65" y="140" width="30" height="90"
                fill="var(--color-away-team, #f78166)" opacity="0.6" rx="6"
                @click="${(x) => x.handleZoneTap('away', 'pads', 'save')}"/>
              <rect class="body-zone" data-zone="pads" x="105" y="140" width="30" height="90"
                fill="var(--color-away-team, #f78166)" opacity="0.6" rx="6"
                @click="${(x) => x.handleZoneTap('away', 'pads', 'save')}"/>
              <!-- Five hole -->
              <rect class="body-zone" data-zone="five-hole" x="88" y="160" width="24" height="20"
                fill="var(--color-away-team, #f78166)" opacity="0.4" rx="4"
                @click="${(x) => x.handleZoneTap('away', 'five-hole', 'save')}"/>
            </svg>
          </div>
        `}
        <button class="pull-goalie-btn ${(x) => x.awayGoaliePulled ? 'active' : ''}"
          @click="${(x) => x.togglePullGoalie('away')}">
          ${(x) => x.awayGoaliePulled ? 'PUT GOALIE BACK' : 'PULL GOALIE'}
        </button>
      </div>
    </div>

    <div class="center-info">
      <div class="shot-counter">
        <span class="shot-label">SHOTS</span>
        <span class="shot-count">${(x) => x.homeShotsOnGoal} - ${(x) => x.awayShotsOnGoal}</span>
      </div>
    </div>

    <div class="goalie-side home-side">
      <div class="side-label">${(x) => x.flipped ? 'AWAY shoots →' : '← HOME shoots'}</div>
      <div class="goalie-visual" data-side="home">
        ${(x) => x.homeGoaliePulled ? html`
          <div class="empty-net" @click="${(x) => x.handleEmptyNetTap('home')}">
            <svg viewBox="0 0 200 180" class="net-svg">
              <rect x="20" y="20" width="160" height="140" fill="none" stroke="#fff" stroke-width="2" rx="4"/>
              <line x1="20" y1="20" x2="100" y2="0" stroke="#fff" stroke-width="1" opacity="0.5"/>
              <line x1="180" y1="20" x2="100" y2="0" stroke="#fff" stroke-width="1" opacity="0.5"/>
              ${repeat(() => [40, 60, 80, 100, 120, 140, 160], html`
                <line x1="${(v) => v}" y1="20" x2="${(v) => v}" y2="160" stroke="#fff" stroke-width="0.5" opacity="0.3"/>
              `)}
              ${repeat(() => [40, 60, 80, 100, 120, 140], html`
                <line x1="20" y1="${(v) => v}" x2="180" y2="${(v) => v}" stroke="#fff" stroke-width="0.5" opacity="0.3"/>
              `)}
              <text x="100" y="100" text-anchor="middle" fill="#f85149" font-size="16" font-weight="bold">EMPTY NET</text>
            </svg>
          </div>
        ` : html`
          <div class="goalie-figure">
            <svg viewBox="0 0 200 260" class="goalie-svg" data-team="home">
              <!-- Net behind goalie -->
              <rect x="10" y="40" width="180" height="200" fill="none" stroke="#fff" stroke-width="1.5" rx="4" opacity="0.6"/>
              ${repeat(() => [30, 50, 70, 90, 110, 130, 150, 170], html`
                <line x1="${(v) => v}" y1="40" x2="${(v) => v}" y2="240" stroke="#fff" stroke-width="0.3" opacity="0.2"/>
              `)}
              ${repeat(() => [60, 80, 100, 120, 140, 160, 180, 200, 220], html`
                <line x1="10" y1="${(v) => v}" x2="190" y2="${(v) => v}" stroke="#fff" stroke-width="0.3" opacity="0.2"/>
              `)}

              <!-- NET ZONES -->
              <rect class="net-zone" data-zone="glove-high" x="10" y="40" width="70" height="80"
                fill="rgba(79,195,247,0.1)" stroke="rgba(79,195,247,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('home', 'glove-high', 'goal')}"/>
              <rect class="net-zone" data-zone="blocker-high" x="120" y="40" width="70" height="80"
                fill="rgba(79,195,247,0.1)" stroke="rgba(79,195,247,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('home', 'blocker-high', 'goal')}"/>
              <rect class="net-zone" data-zone="glove-low" x="10" y="170" width="70" height="70"
                fill="rgba(79,195,247,0.1)" stroke="rgba(79,195,247,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('home', 'glove-low', 'goal')}"/>
              <rect class="net-zone" data-zone="blocker-low" x="120" y="170" width="70" height="70"
                fill="rgba(79,195,247,0.1)" stroke="rgba(79,195,247,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('home', 'blocker-low', 'goal')}"/>
              <rect class="net-zone" data-zone="five-hole-net" x="80" y="180" width="40" height="60"
                fill="rgba(79,195,247,0.1)" stroke="rgba(79,195,247,0.3)" stroke-width="1"
                @click="${(x) => x.handleZoneTap('home', 'five-hole-net', 'goal')}"/>

              <!-- GOALIE BODY -->
              <ellipse class="body-zone" cx="100" cy="60" rx="20" ry="18"
                fill="var(--color-home-team, #4fc3f7)" opacity="0.8"
                @click="${(x) => x.handleZoneTap('home', 'chest', 'save')}"/>
              <rect class="body-zone" x="70" y="78" width="60" height="60"
                fill="var(--color-home-team, #4fc3f7)" opacity="0.7" rx="8"
                @click="${(x) => x.handleZoneTap('home', 'chest', 'save')}"/>
              <rect class="body-zone" x="40" y="85" width="30" height="40"
                fill="var(--color-home-team, #4fc3f7)" opacity="0.7" rx="6"
                @click="${(x) => x.handleZoneTap('home', 'glove', 'save')}"/>
              <rect class="body-zone" x="130" y="85" width="30" height="40"
                fill="var(--color-home-team, #4fc3f7)" opacity="0.7" rx="6"
                @click="${(x) => x.handleZoneTap('home', 'blocker', 'save')}"/>
              <rect class="body-zone" x="65" y="140" width="30" height="90"
                fill="var(--color-home-team, #4fc3f7)" opacity="0.6" rx="6"
                @click="${(x) => x.handleZoneTap('home', 'pads', 'save')}"/>
              <rect class="body-zone" x="105" y="140" width="30" height="90"
                fill="var(--color-home-team, #4fc3f7)" opacity="0.6" rx="6"
                @click="${(x) => x.handleZoneTap('home', 'pads', 'save')}"/>
              <rect class="body-zone" x="88" y="160" width="24" height="20"
                fill="var(--color-home-team, #4fc3f7)" opacity="0.4" rx="4"
                @click="${(x) => x.handleZoneTap('home', 'five-hole', 'save')}"/>
            </svg>
          </div>
        `}
        <button class="pull-goalie-btn ${(x) => x.homeGoaliePulled ? 'active' : ''}"
          @click="${(x) => x.togglePullGoalie('home')}">
          ${(x) => x.homeGoaliePulled ? 'PUT GOALIE BACK' : 'PULL GOALIE'}
        </button>
      </div>
    </div>
  </div>

  <!-- Feedback overlay -->
  ${(x) => x.feedbackText ? html`
    <div class="feedback-overlay ${(x) => x.feedbackType}">
      <span class="feedback-text">${(x) => x.feedbackText}</span>
    </div>
  ` : ''}

  <!-- Shot type picker -->
  ${(x) => x.showShotTypePicker ? html`
    <div class="modal-overlay">
      <div class="modal shot-type-modal">
        <h3>Shot Type</h3>
        <div class="modal-grid">
          ${repeat(() => shotTypes, html<ShotType, GoalieScoring>`
            <button class="modal-btn" @click="${(x, c) => c.parent.selectShotType(x)}">
              ${(x) => x.toUpperCase()}
            </button>
          `)}
        </div>
      </div>
    </div>
  ` : ''}

  <!-- Scorer picker -->
  ${(x) => x.showScorerPicker ? html`
    <div class="modal-overlay">
      <div class="modal roster-modal">
        <h3>Goal Scorer — ${(x) => x.scoringTeamLabel}</h3>
        <div class="jersey-grid">
          ${repeat((x) => x.activeRoster, html<number, GoalieScoring>`
            <button class="jersey-btn" @click="${(x, c) => c.parent.selectScorer(x)}">
              #${(x) => x}
            </button>
          `)}
        </div>
      </div>
    </div>
  ` : ''}

  <!-- Primary assist picker -->
  ${(x) => x.showAssist1Picker ? html`
    <div class="modal-overlay">
      <div class="modal roster-modal">
        <h3>Primary Assist</h3>
        <div class="jersey-grid">
          <button class="jersey-btn unassisted" @click="${(x) => x.selectAssist1(null)}">UNASSISTED</button>
          ${repeat((x) => x.activeRoster.filter(n => n !== x.pendingScorer), html<number, GoalieScoring>`
            <button class="jersey-btn" @click="${(x, c) => c.parent.selectAssist1(x)}">
              #${(x) => x}
            </button>
          `)}
        </div>
      </div>
    </div>
  ` : ''}

  <!-- Secondary assist picker -->
  ${(x) => x.showAssist2Picker ? html`
    <div class="modal-overlay">
      <div class="modal roster-modal">
        <h3>Secondary Assist</h3>
        <div class="jersey-grid">
          <button class="jersey-btn unassisted" @click="${(x) => x.selectAssist2(null)}">NO 2ND ASSIST</button>
          ${repeat((x) => x.activeRoster.filter(n => n !== x.pendingScorer && n !== x.pendingAssist1), html<number, GoalieScoring>`
            <button class="jersey-btn" @click="${(x, c) => c.parent.selectAssist2(x)}">
              #${(x) => x}
            </button>
          `)}
        </div>
      </div>
    </div>
  ` : ''}
`;

const styles = css`
  :host {
    display: block;
    position: relative;
  }
  .goalie-container {
    display: flex;
    align-items: stretch;
    gap: var(--spacing-md, 16px);
    transition: transform 0.3s ease;
  }
  .goalie-container.flipped {
    flex-direction: row-reverse;
  }
  .goalie-side {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-sm, 8px);
  }
  .side-label {
    font-size: var(--font-size-sm, 12px);
    color: var(--color-text-secondary, #8b949e);
    text-transform: uppercase;
    letter-spacing: 1px;
    text-align: center;
  }
  .goalie-visual {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-sm, 8px);
  }
  .goalie-figure, .empty-net {
    width: 100%;
    max-width: 280px;
    cursor: pointer;
  }
  .goalie-svg, .net-svg {
    width: 100%;
    height: auto;
  }
  .net-zone, .body-zone {
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .net-zone:hover {
    opacity: 0.8;
    stroke-width: 2;
  }
  .body-zone:hover {
    opacity: 1;
  }
  .center-info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-width: 80px;
  }
  .shot-counter {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .shot-label {
    font-size: var(--font-size-sm, 12px);
    color: var(--color-text-secondary, #8b949e);
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .shot-count {
    font-size: var(--font-size-xl, 24px);
    font-weight: bold;
    color: var(--color-text-primary, #f0f6fc);
    font-variant-numeric: tabular-nums;
  }
  .pull-goalie-btn {
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-sm, 12px);
    cursor: pointer;
    min-height: 44px;
    touch-action: manipulation;
    transition: background 0.15s, border-color 0.15s;
  }
  .pull-goalie-btn.active {
    background: var(--color-danger, #f85149);
    color: #fff;
    border-color: var(--color-danger, #f85149);
  }
  .feedback-overlay {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    padding: var(--spacing-md, 16px) var(--spacing-xl, 32px);
    border-radius: var(--border-radius-lg, 12px);
    font-size: 32px;
    font-weight: bold;
    pointer-events: none;
    animation: fadeOut 1s forwards;
    z-index: 100;
  }
  .feedback-overlay.save {
    background: rgba(63, 185, 80, 0.9);
    color: #fff;
  }
  .feedback-overlay.goal {
    background: rgba(248, 81, 73, 0.9);
    color: #fff;
  }
  @keyframes fadeOut {
    0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    70% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
    100% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
  }
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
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
    max-width: 500px;
    width: 90%;
  }
  .modal h3 {
    color: var(--color-text-primary, #f0f6fc);
    margin-bottom: var(--spacing-md, 16px);
    text-align: center;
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
    transition: background 0.15s;
  }
  .modal-btn:hover, .modal-btn:active {
    background: var(--color-accent-primary, #4fc3f7);
    color: #000;
  }
  .jersey-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: var(--spacing-sm, 8px);
    max-height: 300px;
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
    transition: background 0.15s;
  }
  .jersey-btn:hover, .jersey-btn:active {
    background: var(--color-accent-primary, #4fc3f7);
    color: #000;
  }
  .jersey-btn.unassisted {
    grid-column: span 5;
    background: var(--color-background-active, #1c2533);
    font-size: var(--font-size-md, 14px);
  }
`;

@customElement({ name: 'goalie-scoring', template, styles })
export class GoalieScoring extends FASTElement {
  @observable flipped: boolean = false;
  @observable homeGoaliePulled: boolean = false;
  @observable awayGoaliePulled: boolean = false;
  @observable homeShotsOnGoal: number = 0;
  @observable awayShotsOnGoal: number = 0;

  @observable feedbackText: string = '';
  @observable feedbackType: string = '';

  @observable showShotTypePicker: boolean = false;
  @observable showScorerPicker: boolean = false;
  @observable showAssist1Picker: boolean = false;
  @observable showAssist2Picker: boolean = false;

  @observable activeRoster: number[] = [];
  @observable scoringTeamLabel: string = '';

  // Pending event state
  private pendingEventType: 'save' | 'goal' = 'save';
  private pendingSide: 'home' | 'away' = 'home';
  private pendingLocation: ShotLocation = ShotLocation.GloveHigh;
  private pendingShotType: ShotType | null = null;
  pendingScorer: number | null = null;
  pendingAssist1: number | null = null;
  private pendingIsEmptyNet: boolean = false;

  // Roster data (set externally)
  @observable homeRoster: number[] = [];
  @observable awayRoster: number[] = [];

  connectedCallback(): void {
    super.connectedCallback();
    // Default roster: 1-25 if not set
    if (this.homeRoster.length === 0) {
      this.homeRoster = Array.from({ length: 25 }, (_, i) => i + 1);
    }
    if (this.awayRoster.length === 0) {
      this.awayRoster = Array.from({ length: 25 }, (_, i) => i + 1);
    }
  }

  handlePeriodChange(event: CustomEvent): void {
    const { newPeriod } = event.detail;
    // Flip goalie sides on period change (odd periods = normal, even = flipped)
    this.flipped = newPeriod % 2 === 0;
  }

  togglePullGoalie(side: 'home' | 'away'): void {
    if (side === 'home') {
      this.homeGoaliePulled = !this.homeGoaliePulled;
    } else {
      this.awayGoaliePulled = !this.awayGoaliePulled;
    }
  }

  handleEmptyNetTap(goalieTeam: 'home' | 'away'): void {
    // Tap on empty net = goal for the shooting team
    this.pendingIsEmptyNet = true;
    this.pendingEventType = 'goal';
    this.pendingSide = goalieTeam === 'home' ? 'away' : 'home'; // Shooting team scores
    this.pendingLocation = ShotLocation.FiveHole;

    this.showFeedback('GOAL!', 'goal');

    // Determine scoring team's roster
    const shootingTeam = goalieTeam === 'home' ? 'away' : 'home';
    if (shootingTeam === 'home') {
      this.awayShotsOnGoal++;
    } else {
      this.homeShotsOnGoal++;
    }

    this.showShotTypePicker = true;
  }

  handleZoneTap(goalieTeam: 'home' | 'away', zone: string, type: 'save' | 'goal'): void {
    const location = zoneToLocation[zone] || ShotLocation.GloveHigh;
    this.pendingEventType = type;
    this.pendingLocation = location;
    this.pendingIsEmptyNet = false;

    // Shooting team is the one NOT represented by this goalie
    const shootingTeam = goalieTeam === 'home' ? 'away' : 'home';
    this.pendingSide = shootingTeam;

    // Track shots on goal
    if (shootingTeam === 'home') {
      this.homeShotsOnGoal++;
    } else {
      this.awayShotsOnGoal++;
    }

    if (type === 'save') {
      this.showFeedback('SAVE!', 'save');
    } else {
      this.showFeedback('GOAL!', 'goal');
    }

    this.showShotTypePicker = true;
  }

  selectShotType(shotType: ShotType): void {
    this.pendingShotType = shotType;
    this.showShotTypePicker = false;

    if (this.pendingEventType === 'save') {
      // Save is complete
      this.$emit('shot-saved', {
        team: this.pendingSide,
        location: this.pendingLocation,
        shotType: this.pendingShotType,
        timestamp: new Date().toISOString(),
      });
      this.resetPending();
    } else {
      // Goal — need scorer
      this.scoringTeamLabel = this.pendingSide === 'home' ? 'HOME' : 'AWAY';
      this.activeRoster = this.pendingSide === 'home' ? [...this.homeRoster] : [...this.awayRoster];
      this.showScorerPicker = true;
    }
  }

  selectScorer(jersey: number): void {
    this.pendingScorer = jersey;
    this.showScorerPicker = false;
    this.showAssist1Picker = true;
  }

  selectAssist1(jersey: number | null): void {
    this.pendingAssist1 = jersey;
    this.showAssist1Picker = false;

    if (jersey === null) {
      // Unassisted — complete the goal
      this.completeGoal([]);
    } else {
      this.showAssist2Picker = true;
    }
  }

  selectAssist2(jersey: number | null): void {
    this.showAssist2Picker = false;
    const assists = [this.pendingAssist1!];
    if (jersey !== null) {
      assists.push(jersey);
    }
    this.completeGoal(assists);
  }

  private completeGoal(assists: number[]): void {
    this.$emit('goal-scored', {
      team: this.pendingSide,
      scorer: this.pendingScorer,
      assists,
      location: this.pendingLocation,
      shotType: this.pendingShotType,
      isEmptyNet: this.pendingIsEmptyNet,
      timestamp: new Date().toISOString(),
    });
    this.resetPending();
  }

  private resetPending(): void {
    this.pendingScorer = null;
    this.pendingAssist1 = null;
    this.pendingShotType = null;
    this.pendingIsEmptyNet = false;
  }

  private showFeedback(text: string, type: string): void {
    this.feedbackText = text;
    this.feedbackType = type;
    setTimeout(() => {
      this.feedbackText = '';
      this.feedbackType = '';
    }, 1000);
  }
}
