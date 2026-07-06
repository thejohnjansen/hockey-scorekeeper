import { FASTElement, customElement, html, css } from '@microsoft/fast-element';

const template = html<PageAdmin>`
  <div class="admin">
    <h2>Admin Panel</h2>
    <nav class="admin-nav">
      <a href="#/admin/teams" class="admin-link">Teams</a>
      <a href="#/admin/venues" class="admin-link">Venues</a>
      <a href="#/admin/officials" class="admin-link">Officials</a>
      <a href="#/admin/games" class="admin-link">Games</a>
    </nav>
    <div class="admin-content">
      <p>Select a section above to manage league data.</p>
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
    margin-bottom: var(--spacing-md, 16px);
  }
  .admin-nav {
    display: flex;
    gap: var(--spacing-md, 16px);
    margin-bottom: var(--spacing-lg, 24px);
    border-bottom: 1px solid var(--color-border, #30363d);
    padding-bottom: var(--spacing-md, 16px);
  }
  .admin-link {
    color: var(--color-text-secondary, #8b949e);
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    border-radius: var(--border-radius, 6px);
    transition: color 0.2s, background 0.2s;
  }
  .admin-link:hover {
    color: var(--color-accent-primary, #4fc3f7);
    background: var(--color-background-hover, #21262d);
    text-decoration: none;
  }
  .admin-content {
    color: var(--color-text-secondary, #8b949e);
  }
`;

@customElement({ name: 'page-admin', template, styles })
export class PageAdmin extends FASTElement {}
