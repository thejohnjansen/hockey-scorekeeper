import { FASTElement, customElement, html, css } from '@microsoft/fast-element';

const template = html<PageHome>`
  <div class="home">
    <h1>🏒 Hockey Scorekeeper</h1>
    <p class="subtitle">Youth Ice Hockey Scoring & Stats</p>
    <div class="quick-actions">
      <div class="action-card" @click="${() => window.location.hash = '#/game'}">
        <span class="icon">📋</span>
        <span class="label">Score a Game</span>
      </div>
      <div class="action-card" @click="${() => window.location.hash = '#/stats'}">
        <span class="icon">📊</span>
        <span class="label">View Stats</span>
      </div>
      <div class="action-card" @click="${() => window.location.hash = '#/admin'}">
        <span class="icon">⚙️</span>
        <span class="label">Admin</span>
      </div>
    </div>
  </div>
`;

const styles = css`
  :host {
    display: block;
    padding: var(--spacing-xl, 32px);
    text-align: center;
  }
  h1 {
    font-size: var(--font-size-heading, 32px);
    margin-bottom: var(--spacing-sm, 8px);
    color: var(--color-text-primary, #f0f6fc);
  }
  .subtitle {
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-lg, 18px);
    margin-bottom: var(--spacing-xl, 32px);
  }
  .quick-actions {
    display: flex;
    gap: var(--spacing-lg, 24px);
    justify-content: center;
    flex-wrap: wrap;
  }
  .action-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-sm, 8px);
    padding: var(--spacing-lg, 24px);
    background: var(--color-background-card, #161b22);
    border: 1px solid var(--color-border, #30363d);
    border-radius: var(--border-radius-lg, 12px);
    cursor: pointer;
    transition: border-color 0.2s, transform 0.2s;
    min-width: 160px;
  }
  .action-card:hover {
    border-color: var(--color-accent-primary, #4fc3f7);
    transform: translateY(-2px);
  }
  .icon {
    font-size: 32px;
  }
  .label {
    font-size: var(--font-size-md, 14px);
    color: var(--color-text-primary, #f0f6fc);
  }
`;

@customElement({ name: 'page-home', template, styles })
export class PageHome extends FASTElement {}
