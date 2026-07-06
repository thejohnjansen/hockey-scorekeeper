import { FASTElement, customElement, html, css } from '@microsoft/fast-element';

const template = html<PageStats>`
  <div class="stats">
    <h2>Statistics</h2>
    <div class="stats-sections">
      <div class="stats-card">
        <h3>Player Stats</h3>
        <p>View individual player statistics including goals, assists, and penalty minutes.</p>
      </div>
      <div class="stats-card">
        <h3>Team Stats</h3>
        <p>View team standings, win/loss records, and special teams performance.</p>
      </div>
    </div>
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
  h3 {
    color: var(--color-accent-primary, #4fc3f7);
    margin-bottom: var(--spacing-sm, 8px);
  }
  .stats-sections {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: var(--spacing-lg, 24px);
  }
  .stats-card {
    padding: var(--spacing-lg, 24px);
    background: var(--color-background-card, #161b22);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius, 6px);
  }
  .stats-card p {
    color: var(--color-text-secondary, #8b949e);
  }
`;

@customElement({ name: 'page-stats', template, styles })
export class PageStats extends FASTElement {}
