import { FASTElement, customElement, html, css } from '@microsoft/fast-element';

const template = html<PageGame>`
  <div class="game">
    <h2>Game Scoring</h2>
    <div class="scoreboard-placeholder">
      <div class="team home">
        <span class="team-name">HOME</span>
        <span class="score">0</span>
      </div>
      <div class="period-info">
        <span class="period">1st Period</span>
        <span class="time">20:00</span>
      </div>
      <div class="team away">
        <span class="team-name">AWAY</span>
        <span class="score">0</span>
      </div>
    </div>
    <p class="placeholder-text">Select a game to begin scoring.</p>
  </div>
`;

const styles = css`
  :host {
    display: block;
    padding: var(--spacing-lg, 24px);
  }
  h2 {
    color: var(--color-text-primary, #f0f6fc);
    margin-bottom: var(--spacing-lg, 24px);
  }
  .scoreboard-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-xl, 32px);
    padding: var(--spacing-xl, 32px);
    background: var(--color-background-card, #161b22);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius-lg, 12px);
    margin-bottom: var(--spacing-lg, 24px);
  }
  .team {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-sm, 8px);
  }
  .team-name {
    font-size: var(--font-size-md, 14px);
    color: var(--color-text-secondary, #8b949e);
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .team.home .score {
    color: var(--color-home-team, #4fc3f7);
  }
  .team.away .score {
    color: var(--color-away-team, #f78166);
  }
  .score {
    font-size: 48px;
    font-weight: bold;
  }
  .period-info {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-xs, 4px);
  }
  .period {
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-sm, 12px);
    text-transform: uppercase;
  }
  .time {
    font-size: var(--font-size-xl, 24px);
    color: var(--color-text-primary, #f0f6fc);
    font-variant-numeric: tabular-nums;
  }
  .placeholder-text {
    color: var(--color-text-secondary, #8b949e);
    text-align: center;
  }
`;

@customElement({ name: 'page-game', template, styles })
export class PageGame extends FASTElement {}
