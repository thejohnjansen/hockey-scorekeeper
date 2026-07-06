import { FASTElement, customElement, html, css, observable, repeat } from '@microsoft/fast-element';

const template = html<BlockedShotEntry>`
  ${(x) => x.showModal ? html`
    <div class="modal-overlay">
      <div class="modal">
        <!-- Step 1: Team -->
        ${(x) => x.step === 1 ? html`
          <h3>Blocked Shot — Team that Blocked</h3>
          <div class="team-toggle">
            <button class="team-btn home" @click="${(x) => x.selectTeam('home')}">HOME</button>
            <button class="team-btn away" @click="${(x) => x.selectTeam('away')}">AWAY</button>
          </div>
          <button class="cancel-btn" @click="${(x) => x.close()}">Cancel</button>
        ` : ''}

        <!-- Step 2: Jersey -->
        ${(x) => x.step === 2 ? html`
          <h3>Blocked Shot — Blocker Jersey #</h3>
          <div class="jersey-grid">
            ${repeat((x) => x.activeRoster, html<number, BlockedShotEntry>`
              <button class="jersey-btn" @click="${(x, c) => c.parent.selectJersey(x)}">
                #${(x) => x}
              </button>
            `)}
          </div>
          <button class="cancel-btn" @click="${(x) => x.close()}">Cancel</button>
        ` : ''}
      </div>
    </div>
  ` : ''}
`;

const styles = css`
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
    max-width: 450px;
    width: 90%;
  }
  .modal h3 {
    color: var(--color-text-primary, #f0f6fc);
    margin-bottom: var(--spacing-md, 16px);
    text-align: center;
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
  }
  .jersey-btn:hover { background: var(--color-accent-primary, #4fc3f7); color: #000; }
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

@customElement({ name: 'blocked-shot-entry', template, styles })
export class BlockedShotEntry extends FASTElement {
  @observable showModal: boolean = false;
  @observable step: number = 1;
  @observable activeRoster: number[] = [];

  private selectedTeam: 'home' | 'away' = 'home';

  homeRoster: number[] = [];
  awayRoster: number[] = [];

  open(): void {
    this.showModal = true;
    this.step = 1;
  }

  close(): void {
    this.showModal = false;
    this.step = 1;
  }

  selectTeam(team: 'home' | 'away'): void {
    this.selectedTeam = team;
    this.activeRoster = team === 'home' ? [...this.homeRoster] : [...this.awayRoster];
    this.step = 2;
  }

  selectJersey(jersey: number): void {
    this.$emit('blocked-shot', {
      team: this.selectedTeam,
      blockerJersey: jersey,
      timestamp: new Date().toISOString(),
    });
    this.close();
  }
}
