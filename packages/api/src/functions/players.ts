import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { Player, Position } from '@hockey-scorekeeper/shared';

const mockPlayers: Player[] = [
  {
    id: 'player-1',
    teamId: 'team-1',
    firstName: 'Alex',
    lastName: 'Johnson',
    jerseyNumber: 9,
    position: Position.Forward,
  },
  {
    id: 'player-2',
    teamId: 'team-1',
    firstName: 'Sam',
    lastName: 'Williams',
    jerseyNumber: 22,
    position: Position.Defense,
  },
];

async function getPlayers(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const teamId = req.query.get('teamId');
  const filtered = teamId ? mockPlayers.filter((p) => p.teamId === teamId) : mockPlayers;
  return { status: 200, jsonBody: filtered };
}

async function createPlayer(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const body = (await req.json()) as Partial<Player>;
  const newPlayer: Player = {
    id: `player-${Date.now()}`,
    teamId: body.teamId || '',
    firstName: body.firstName || '',
    lastName: body.lastName || '',
    jerseyNumber: body.jerseyNumber || 0,
    position: body.position || Position.Forward,
  };
  return { status: 201, jsonBody: newPlayer };
}

async function updatePlayer(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const body = (await req.json()) as Partial<Player>;
  return { status: 200, jsonBody: { ...body, id } };
}

async function deletePlayer(_req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 204 };
}

app.http('players-list', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'players',
  handler: getPlayers,
});

app.http('players-create', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'players',
  handler: createPlayer,
});

app.http('players-update', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'players/{id}',
  handler: updatePlayer,
});

app.http('players-delete', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'players/{id}',
  handler: deletePlayer,
});
