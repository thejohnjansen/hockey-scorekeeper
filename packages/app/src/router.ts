export interface Route {
  path: string;
  title: string;
  render: () => string;
}

type RouteChangeHandler = (route: Route) => void;

class HashRouter {
  private routes: Map<string, Route> = new Map();
  private listeners: RouteChangeHandler[] = [];
  private currentRoute: Route | null = null;

  constructor() {
    window.addEventListener('hashchange', () => this.handleHashChange());
    window.addEventListener('load', () => this.handleHashChange());
  }

  register(route: Route): void {
    this.routes.set(route.path, route);
  }

  navigate(path: string): void {
    window.location.hash = path;
  }

  onRouteChange(handler: RouteChangeHandler): void {
    this.listeners.push(handler);
    // Immediately notify if a route is already resolved
    if (this.currentRoute) {
      handler(this.currentRoute);
    }
  }

  getCurrentRoute(): Route | null {
    return this.currentRoute;
  }

  resolve(): void {
    this.handleHashChange();
  }

  private handleHashChange(): void {
    const hash = window.location.hash.slice(1) || '/';
    const route = this.matchRoute(hash);

    if (route) {
      this.currentRoute = route;
      this.listeners.forEach((handler) => handler(route));
    }
  }

  private matchRoute(hash: string): Route | null {
    // Exact match first
    if (this.routes.has(hash)) {
      return this.routes.get(hash)!;
    }
    // Try prefix matching for nested routes
    const segments = hash.split('/').filter(Boolean);
    while (segments.length > 0) {
      const prefix = '/' + segments.join('/');
      if (this.routes.has(prefix)) {
        return this.routes.get(prefix)!;
      }
      segments.pop();
    }
    // Fallback to home
    return this.routes.get('/') || null;
  }
}

export const router = new HashRouter();

// Register all application routes
router.register({
  path: '/',
  title: 'Home',
  render: () => '<page-home></page-home>',
});

router.register({
  path: '/admin',
  title: 'Admin',
  render: () => '<page-admin></page-admin>',
});

router.register({
  path: '/admin/teams',
  title: 'Teams',
  render: () => '<page-admin></page-admin>',
});

router.register({
  path: '/admin/venues',
  title: 'Venues',
  render: () => '<page-admin></page-admin>',
});

router.register({
  path: '/admin/officials',
  title: 'Officials',
  render: () => '<page-admin></page-admin>',
});

router.register({
  path: '/admin/games',
  title: 'Games',
  render: () => '<page-admin></page-admin>',
});

router.register({
  path: '/game',
  title: 'Game',
  render: () => '<page-game></page-game>',
});

router.register({
  path: '/stats',
  title: 'Stats',
  render: () => '<page-stats></page-stats>',
});
