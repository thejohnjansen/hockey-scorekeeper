import { FASTElement, customElement, html, css, observable, repeat } from '@microsoft/fast-element';
import { ShotLocation, ShotType, PenaltyType } from '@hockey-scorekeeper/shared';
import type { GameSettings } from './game-settings.js';
import type { ActivePenalty } from './penalty-tracker.js';

interface GameEventLog {
  id: string;
  time: string;
  description: string;
  type: 'goal' | 'save' | 'penalty' | 'blocked' | 'info';
}

const EVENTS_STORAGE_KEY = 'hockey-game-events';
const SCORE_STORAGE_KEY = 'hockey-game-score';

const template = html<GameScoringPage>`
  <!-- Settings screen (pre-game) -->
  ${(x) => x.gameState === 'settings' ? html`
    <div class="settings-wrapper">
      <game-settings @settings-applied="${(x, c) => x.startGame((c.event as CustomEvent).detail)}"></game-settings>
    </div>
  ` : ''}

  <!-- Main scoring UI -->
  ${(x) => x.gameState === 'playing' || x.gameState === 'shootout' ? html`
    <div class="scoring-layout">
      <!-- Score Header -->
      <header class="score-header">
        <div class="team-score home">
          <span class="team-name">${(x) => x.homeTeamName}</span>
          <span class="score">${(x) => x.homeScore}</span>
        </div>
        <div class="game-info">
          <game-timer
            period-length="${(x) => x.settings.periodLengthMinutes}"
            @period-change="${(x, c) => x.handlePeriodChange(c.event as CustomEvent)}"
            @game-end="${(x) => x.handleGameEnd()}"
            @period-time-expired="${(x, c) => x.handlePeriodExpired(c.event as CustomEvent)}"
          ></game-timer>
        </div>
        <div class="team-score away">
          <span class="team-name">${(x) => x.awayTeamName}</span>
          <span class="score">${(x) => x.awayScore}</span>
        </div>
      </header>

      <!-- Main content area -->
      <div class="main-content">
        <!-- Center: Goalies or Shootout -->
        <div class="center-area">
          ${(x) => x.gameState === 'shootout' ? html`
            <shootout-mode
              @shootout-complete="${(x, c) => x.handleShootoutComplete(c.event as CustomEvent)}"
              @shootout-ended="${(x) => x.handleGameEnd()}"
            ></shootout-mode>
          ` : html`
            <goalie-scoring
              @shot-saved="${(x, c) => x.handleShotSaved(c.event as CustomEvent)}"
              @goal-scored="${(x, c) => x.handleGoalScored(c.event as CustomEvent)}"
            ></goalie-scoring>
          `}
        </div>

        <!-- Right sidebar -->
        <aside class="sidebar">
          <penalty-tracker></penalty-tracker>
          <div class="event-log">
            <h4 class="section-title">Period Events</h4>
            <div class="event-list">
              ${repeat((x) => x.eventLog.slice(0, 20), html<GameEventLog>`
                <div class="event-item ${(x) => x.type}">
                  <span class="event-time">${(x) => x.time}</span>
                  <span class="event-desc">${(x) => x.description}</span>
                </div>
              `)}
            </div>
          </div>
        </aside>
      </div>

      <!-- Action bar -->
      <footer class="action-bar">
        <button class="action-btn penalty" @click="${(x) => x.openPenaltyInput()}">
          PENALTY
        </button>
        ${(x) => x.gameState !== 'shootout' ? html`
          <button class="action-btn blocked" @click="${(x) => x.openBlockedShot()}">
            BLOCKED SHOT
          </button>
        ` : ''}
        <button class="action-btn settings-gear" @click="${(x) => x.showSettingsGear()}">
          ⚙
        </button>
      </footer>
    </div>

    <!-- Blocked shot modal -->
    <blocked-shot-entry
      @blocked-shot="${(x, c) => x.handleBlockedShot(c.event as CustomEvent)}"
    ></blocked-shot-entry>

    <!-- Power play goal prompt -->
    ${(x) => x.showPowerPlayPrompt ? html`
      <div class="modal-overlay">
        <div class="modal pp-modal">
          <h3>Power Play Goal!</h3>
          <p>End a penalty?</p>
          <div class="pp-penalties">
            ${repeat((x) => x.ppPenalties, html<ActivePenalty, GameScoringPage>`
              <button class="pp-penalty-btn" @click="${(x, c) => c.parent.endPenaltyOnGoal(x)}">
                #${(x) => x.jersey} ${(x) => x.team.toUpperCase()} — ${(x, c) => c.parent.formatPenaltyTimeFromPage(x.remainingMs)}
              </button>
            `)}
          </div>
          <button class="cancel-btn" @click="${(x) => { x.showPowerPlayPrompt = false; }}">
            No — Keep All Penalties
          </button>
        </div>
      </div>
    ` : ''}
  ` : ''}

  <!-- Game over -->
  ${(x) => x.gameState === 'ended' ? html`
    <div class="game-over">
      <h2>GAME FINAL</h2>
      <div class="final-score">
        <span class="home">${(x) => x.homeTeamName} ${(x) => x.homeScore}</span>
        <span class="separator">-</span>
        <span class="away">${(x) => x.awayTeamName} ${(x) => x.awayScore}</span>
      </div>
      <button class="new-game-btn" @click="${(x) => x.newGame()}">NEW GAME</button>
    </div>
  ` : ''}
`;

const styles = css`
  :host {
    display: block;
    height: 100%;
    overflow: hidden;
  }
  .settings-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: calc(100vh - 60px);
    padding: var(--spacing-lg, 24px);
  }
  .scoring-layout {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 60px);
    overflow: hidden;
  }
  .score-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    background: var(--color-background-nav, #0d1117);
    border-bottom: 1px solid var(--color-border, #30363d);
    flex-shrink: 0;
  }
  .team-score {
    display: flex;
    align-items: center;
    gap: var(--spacing-md, 16px);
  }
  .team-score .team-name {
    font-size: var(--font-size-md, 14px);
    color: var(--color-text-secondary, #8b949e);
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .team-score .score {
    font-size: 36px;
    font-weight: bold;
  }
  .team-score.home .score { color: var(--color-home-team, #4fc3f7); }
  .team-score.away .score { color: var(--color-away-team, #f78166); }
  .game-info {
    flex: 1;
    display: flex;
    justify-content: center;
  }
  .main-content {
    display: flex;
    flex: 1;
    overflow: hidden;
  }
  .center-area {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-md, 16px);
    overflow: auto;
  }
  .sidebar {
    width: 280px;
    border-left: 1px solid var(--color-border, #30363d);
    display: flex;
    flex-direction: column;
    padding: var(--spacing-sm, 8px);
    overflow-y: auto;
    gap: var(--spacing-md, 16px);
    flex-shrink: 0;
  }
  .section-title {
    font-size: var(--font-size-sm, 12px);
    color: var(--color-text-secondary, #8b949e);
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: var(--spacing-xs, 4px);
  }
  .event-log {
    flex: 1;
    overflow-y: auto;
  }
  .event-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .event-item {
    display: flex;
    gap: var(--spacing-sm, 8px);
    padding: 3px var(--spacing-sm, 8px);
    border-radius: 3px;
    font-size: 11px;
  }
  .event-item.goal { background: rgba(63, 185, 80, 0.1); }
  .event-item.penalty { background: rgba(210, 153, 34, 0.1); }
  .event-item.save { background: transparent; }
  .event-item.blocked { background: rgba(79, 195, 247, 0.05); }
  .event-time {
    color: var(--color-text-secondary, #8b949e);
    font-variant-numeric: tabular-nums;
    min-width: 36px;
  }
  .event-desc {
    color: var(--color-text-primary, #f0f6fc);
  }
  .event-item.goal .event-desc { color: var(--color-success, #3fb950); font-weight: 600; }
  .event-item.penalty .event-desc { color: var(--color-warning, #d29922); }
  .action-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-md, 16px);
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    background: var(--color-background-card, #161b22);
    border-top: 1px solid var(--color-border, #30363d);
    flex-shrink: 0;
  }
  .action-btn {
    padding: var(--spacing-sm, 8px) var(--spacing-lg, 24px);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
    background: var(--color-background-hover, #21262d);
    color: var(--color-text-primary, #f0f6fc);
    font-size: var(--font-size-md, 14px);
    font-weight: 600;
    cursor: pointer;
    min-height: 44px;
    touch-action: manipulation;
    transition: background 0.15s;
  }
  .action-btn:hover { background: var(--color-background-active, #1c2533); }
  .action-btn.penalty { border-color: var(--color-warning, #d29922); color: var(--color-warning, #d29922); }
  .action-btn.blocked { border-color: var(--color-accent-primary, #4fc3f7); color: var(--color-accent-primary, #4fc3f7); }
  .action-btn.settings-gear { font-size: 20px; min-width: 44px; padding: var(--spacing-sm, 8px); }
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
    margin-bottom: var(--spacing-sm, 8px);
    text-align: center;
  }
  .modal p {
    color: var(--color-text-secondary, #8b949e);
    text-align: center;
    margin-bottom: var(--spacing-md, 16px);
  }
  .pp-penalties {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm, 8px);
  }
  .pp-penalty-btn {
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    border: 1px solid var(--color-warning, #d29922);
    border-radius: var(--border-radius, 6px);
    background: rgba(210, 153, 34, 0.1);
    color: var(--color-text-primary, #f0f6fc);
    font-size: var(--font-size-md, 14px);
    cursor: pointer;
    min-height: 44px;
    touch-action: manipulation;
  }
  .pp-penalty-btn:hover { background: rgba(210, 153, 34, 0.3); }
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
  .game-over {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: calc(100vh - 60px);
    gap: var(--spacing-lg, 24px);
  }
  .game-over h2 {
    color: var(--color-text-primary, #f0f6fc);
    font-size: 48px;
  }
  .final-score {
    display: flex;
    align-items: center;
    gap: var(--spacing-xl, 32px);
    font-size: 36px;
    font-weight: bold;
  }
  .final-score .home { color: var(--color-home-team, #4fc3f7); }
  .final-score .away { color: var(--color-away-team, #f78166); }
  .final-score .separator { color: var(--color-text-secondary, #8b949e); }
  .new-game-btn {
    padding: var(--spacing-md, 16px) var(--spacing-xl, 32px);
    border: none;
    border-radius: var(--border-radius, 6px);
    background: var(--color-accent-primary, #4fc3f7);
    color: #000;
    font-size: var(--font-size-lg, 18px);
    font-weight: bold;
    cursor: pointer;
    min-height: 56px;
  }

  @media (max-width: 900px) {
    .sidebar { width: 200px; }
  }
  @media (max-width: 700px) {
    .main-content { flex-direction: column; }
    .sidebar {
      width: 100%;
      border-left: none;
      border-top: 1px solid var(--color-border, #30363d);
      max-height: 200px;
    }
  }
`;

@customElement({ name: 'game-scoring-page', template, styles })
export class GameScoringPage extends FASTElement {
  @observable gameState: 'settings' | 'playing' | 'shootout' | 'ended' = 'settings';
  @observable homeScore: number = 0;
  @observable awayScore: number = 0;
  @observable homeTeamName: string = 'HOME';
  @observable awayTeamName: string = 'AWAY';
  @observable eventLog: GameEventLog[] = [];
  @observable showPowerPlayPrompt: boolean = false;
  @observable ppPenalties: ActivePenalty[] = [];

  settings: GameSettings = {
    periodLengthMinutes: 15,
    detailedGoalieTracking: true,
    homeStartsSide: 'right',
    overtimeEnabled: true,
    shootoutEnabled: true,
  };

  private nextEventId: number = 1;

  connectedCallback(): void {
    super.connectedCallback();
    this.loadState();
  }

  startGame(settings: GameSettings): void {
    this.settings = settings;
    this.gameState = 'playing';
    this.homeScore = 0;
    this.awayScore = 0;
    this.eventLog = [];
    this.saveState();
  }

  handlePeriodChange(event: CustomEvent): void {
    const { previousPeriod, newPeriod } = event.detail;
    this.addEventLog(`End of Period ${previousPeriod}`, 'info');

    // Forward to goalie-scoring for flip
    const goalieEl = this.shadowRoot?.querySelector('goalie-scoring') as any;
    if (goalieEl?.handlePeriodChange) {
      goalieEl.handlePeriodChange(event);
    }
  }

  handlePeriodExpired(_event: CustomEvent): void {
    // Timer expired naturally
  }

  handleGameEnd(): void {
    this.gameState = 'ended';
    this.addEventLog('GAME FINAL', 'info');
    this.saveState();
  }

  handleShotSaved(event: CustomEvent): void {
    const { team, location, shotType } = event.detail;
    const locationName = ShotLocation[location] || 'unknown';
    const typeName = shotType || 'shot';
    this.addEventLog(`Save (${locationName}) ${typeName} — ${team.toUpperCase()}`, 'save');
    this.saveState();
  }

  handleGoalScored(event: CustomEvent): void {
    const { team, scorer, assists, isEmptyNet } = event.detail;

    if (team === 'home') {
      this.homeScore++;
    } else {
      this.awayScore++;
    }

    let desc = `GOAL #${scorer} ${team.toUpperCase()}`;
    if (assists.length > 0) {
      desc += ` (${assists.map((a: number) => `#${a}`).join(', ')})`;
    }
    if (isEmptyNet) {
      desc += ' [EN]';
    }
    this.addEventLog(desc, 'goal');

    // Check for power play goal — look at opposing team's penalties
    const opposingTeam = team === 'home' ? 'away' : 'home';
    const penaltyTracker = this.shadowRoot?.querySelector('penalty-tracker') as any;
    if (penaltyTracker) {
      const minors = penaltyTracker.getActiveMinorsForTeam(opposingTeam);
      if (minors.length > 0) {
        this.ppPenalties = minors;
        this.showPowerPlayPrompt = true;
      }
    }

    this.saveState();
  }

  endPenaltyOnGoal(penalty: ActivePenalty): void {
    const penaltyTracker = this.shadowRoot?.querySelector('penalty-tracker') as any;
    if (penaltyTracker) {
      penaltyTracker.activePenalties = penaltyTracker.activePenalties.filter(
        (p: ActivePenalty) => p.id !== penalty.id
      );
    }
    this.showPowerPlayPrompt = false;
  }

  handleBlockedShot(event: CustomEvent): void {
    const { team, blockerJersey } = event.detail;
    this.addEventLog(`Blocked shot #${blockerJersey} ${team.toUpperCase()}`, 'blocked');
    this.saveState();
  }

  handleShootoutComplete(event: CustomEvent): void {
    const { winner } = event.detail;
    if (winner === 'home') {
      this.homeScore++;
    } else {
      this.awayScore++;
    }
    this.addEventLog(`Shootout won by ${winner.toUpperCase()}`, 'goal');
    this.saveState();
  }

  openPenaltyInput(): void {
    const penaltyTracker = this.shadowRoot?.querySelector('penalty-tracker') as any;
    if (penaltyTracker) {
      penaltyTracker.openPenaltyInput();
    }
  }

  openBlockedShot(): void {
    const blockedEntry = this.shadowRoot?.querySelector('blocked-shot-entry') as any;
    if (blockedEntry) {
      blockedEntry.homeRoster = Array.from({ length: 25 }, (_, i) => i + 1);
      blockedEntry.awayRoster = Array.from({ length: 25 }, (_, i) => i + 1);
      blockedEntry.open();
    }
  }

  showSettingsGear(): void {
    // Toggle back to settings (in a real app this would be a side panel)
    this.gameState = 'settings';
  }

  formatPenaltyTimeFromPage(ms: number): string {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  newGame(): void {
    localStorage.removeItem(EVENTS_STORAGE_KEY);
    localStorage.removeItem(SCORE_STORAGE_KEY);
    localStorage.removeItem('hockey-timer-state');
    this.homeScore = 0;
    this.awayScore = 0;
    this.eventLog = [];
    this.gameState = 'settings';
  }

  private addEventLog(description: string, type: GameEventLog['type']): void {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    this.eventLog = [
      { id: `evt-${this.nextEventId++}`, time, description, type },
      ...this.eventLog,
    ];
  }

  private saveState(): void {
    const state = {
      gameState: this.gameState,
      homeScore: this.homeScore,
      awayScore: this.awayScore,
      eventLog: this.eventLog,
      settings: this.settings,
    };
    localStorage.setItem(SCORE_STORAGE_KEY, JSON.stringify(state));
  }

  private loadState(): void {
    const raw = localStorage.getItem(SCORE_STORAGE_KEY);
    if (!raw) return;
    try {
      const state = JSON.parse(raw);
      if (state.gameState && state.gameState !== 'settings') {
        this.gameState = state.gameState;
        this.homeScore = state.homeScore || 0;
        this.awayScore = state.awayScore || 0;
        this.eventLog = state.eventLog || [];
        this.settings = state.settings || this.settings;
        this.nextEventId = this.eventLog.length + 1;
      }
    } catch {
      // ignore corrupt state
    }
  }
}
