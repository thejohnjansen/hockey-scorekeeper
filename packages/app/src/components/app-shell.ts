import { FASTElement, customElement, html, css, observable } from '@microsoft/fast-element';
import { router, Route } from '../router.js';

const template = html<AppShell>`
  <div class="shell">
    <nav class="navbar">
      <a href="#/" class="brand">🏒 Hockey Scorekeeper</a>
      <div class="nav-links">
        <a href="#/" class="nav-link ${(x) => x.activeRoute === '/' ? 'active' : ''}">Home</a>
        <a href="#/game" class="nav-link ${(x) => x.activeRoute === '/game' ? 'active' : ''}">Game</a>
        <a href="#/stats" class="nav-link ${(x) => x.activeRoute === '/stats' ? 'active' : ''}">Stats</a>
        <a href="#/admin" class="nav-link ${(x) => x.activeRoute?.startsWith('/admin') ? 'active' : ''}">Admin</a>
      </div>
    </nav>
    <main class="content" :innerHTML="${(x) => x.pageContent}"></main>
  </div>
`;

const styles = css`
  :host {
    display: block;
    min-height: 100vh;
  }
  .shell {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }
  .navbar {
    display: flex;
    align-items: center;
    padding: var(--spacing-md, 16px) var(--spacing-lg, 24px);
    background: var(--color-background-nav, #0d1117);
    border-bottom: 1px solid var(--color-border, #30363d);
    gap: var(--spacing-xl, 32px);
  }
  .brand {
    font-size: var(--font-size-lg, 18px);
    font-weight: bold;
    color: var(--color-text-primary, #f0f6fc);
    white-space: nowrap;
  }
  .brand:hover {
    text-decoration: none;
    color: var(--color-accent-primary, #4fc3f7);
  }
  .nav-links {
    display: flex;
    gap: var(--spacing-sm, 8px);
  }
  .nav-link {
    padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
    border-radius: var(--border-radius, 6px);
    color: var(--color-text-secondary, #8b949e);
    font-size: var(--font-size-md, 14px);
    transition: color 0.2s, background 0.2s;
  }
  .nav-link:hover {
    color: var(--color-text-primary, #f0f6fc);
    background: var(--color-background-hover, #21262d);
    text-decoration: none;
  }
  .nav-link.active {
    color: var(--color-accent-primary, #4fc3f7);
    background: var(--color-background-active, #1c2533);
  }
  .content {
    flex: 1;
    padding: 0;
  }
`;

@customElement({ name: 'app-shell', template, styles })
export class AppShell extends FASTElement {
  @observable pageContent: string = '';
  @observable activeRoute: string = '/';

  connectedCallback(): void {
    super.connectedCallback();
    router.onRouteChange((route: Route) => {
      this.pageContent = route.render();
      this.activeRoute = route.path;
      document.title = `${route.title} — Hockey Scorekeeper`;
    });
    // Trigger initial route
    const hash = window.location.hash.slice(1) || '/';
    window.location.hash = hash;
  }
}
