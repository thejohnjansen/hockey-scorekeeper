import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { Game, GameEvent, GameStatus } from '@hockey-scorekeeper/shared';

const mockGames: Game[] = [
  {
    id: 'game-1',
    leagueId: 'league-1',
    homeTeamId: 'team-1',
    awayTeamId: 'team-2',
    venueId: 'venue-1',
    dateTime: '2026-11-15T18:00:00Z',
    officialIds: ['official-1'],
    status: GameStatus.Scheduled,
    periods: [],
  },
];

async function getGames(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const leagueId = req.query.get('leagueId');
  const teamId = req.query.get('teamId');
  const status = req.query.get('status');

  let filtered = mockGames;
  if (leagueId) filtered = filtered.filter((g) => g.leagueId === leagueId);
  if (teamId) filtered = filtered.filter((g) => g.homeTeamId === teamId || g.awayTeamId === teamId);
  if (status) filtered = filtered.filter((g) => g.status === status);

  return { status: 200, jsonBody: filtered };
}

async function getGameById(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const game = mockGames.find((g) => g.id === id);
  if (!game) {
    return { status: 404, jsonBody: { error: 'Game not found' } };
  }
  return { status: 200, jsonBody: game };
}

async function createGame(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const body = (await req.json()) as Partial<Game>;
  const newGame: Game = {
    id: `game-${Date.now()}`,
    leagueId: body.leagueId || '',
    homeTeamId: body.homeTeamId || '',
    awayTeamId: body.awayTeamId || '',
    venueId: body.venueId || '',
    dateTime: body.dateTime || new Date().toISOString(),
    officialIds: body.officialIds || [],
    status: GameStatus.Scheduled,
    periods: [],
  };
  return { status: 201, jsonBody: newGame };
}

async function updateGame(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const body = (await req.json()) as Partial<Game>;
  return { status: 200, jsonBody: { ...body, id } };
}

async function deleteGame(_req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 204 };
}

// Game events sub-resource
async function getGameEvents(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const game = mockGames.find((g) => g.id === id);
  if (!game) {
    return { status: 404, jsonBody: { error: 'Game not found' } };
  }
  const events = game.periods.flatMap((p) => p.events);
  return { status: 200, jsonBody: events };
}

async function appendGameEvent(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const _event = (await req.json()) as GameEvent;
  return { status: 201, jsonBody: { message: 'Event appended' } };
}

// Game roster sub-resource
async function getGameRoster(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  return {
    status: 200,
    jsonBody: { gameId: id, teamId: '', playerIds: [], scratchedPlayerIds: [] },
  };
}

async function updateGameRoster(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const body = (await req.json()) as Record<string, unknown>;
  return { status: 200, jsonBody: { gameId: id, ...body } };
}

// Register routes
app.http('games-list', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'games',
  handler: getGames,
});

app.http('games-get', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'games/{id}',
  handler: getGameById,
});

app.http('games-create', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'games',
  handler: createGame,
});

app.http('games-update', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'games/{id}',
  handler: updateGame,
});

app.http('games-delete', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'games/{id}',
  handler: deleteGame,
});

app.http('games-events-get', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'games/{id}/events',
  handler: getGameEvents,
});

app.http('games-events-append', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'games/{id}/events',
  handler: appendGameEvent,
});

app.http('games-roster-get', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'games/{id}/roster',
  handler: getGameRoster,
});

app.http('games-roster-update', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'games/{id}/roster',
  handler: updateGameRoster,
});
