import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { Team } from '@hockey-scorekeeper/shared';

const mockTeams: Team[] = [
  {
    id: 'team-1',
    leagueId: 'league-1',
    name: 'Ice Dragons',
    abbreviation: 'ICE',
    homeVenueId: 'venue-1',
  },
  {
    id: 'team-2',
    leagueId: 'league-1',
    name: 'Thunder Hawks',
    abbreviation: 'THK',
    homeVenueId: 'venue-2',
  },
];

async function getTeams(_req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 200, jsonBody: mockTeams };
}

async function getTeamById(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const team = mockTeams.find((t) => t.id === id);
  if (!team) {
    return { status: 404, jsonBody: { error: 'Team not found' } };
  }
  return { status: 200, jsonBody: team };
}

async function createTeam(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const body = (await req.json()) as Partial<Team>;
  const newTeam: Team = {
    id: `team-${Date.now()}`,
    leagueId: body.leagueId || '',
    name: body.name || '',
    abbreviation: body.abbreviation || '',
    homeVenueId: body.homeVenueId || '',
  };
  return { status: 201, jsonBody: newTeam };
}

async function updateTeam(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const body = (await req.json()) as Partial<Team>;
  return { status: 200, jsonBody: { ...body, id } };
}

async function deleteTeam(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 204 };
}

app.http('teams-list', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'teams',
  handler: getTeams,
});

app.http('teams-get', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'teams/{id}',
  handler: getTeamById,
});

app.http('teams-create', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'teams',
  handler: createTeam,
});

app.http('teams-update', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'teams/{id}',
  handler: updateTeam,
});

app.http('teams-delete', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'teams/{id}',
  handler: deleteTeam,
});
