import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';

interface PlayerStats {
  playerId: string;
  games: number;
  goals: number;
  assists: number;
  points: number;
  penaltyMinutes: number;
  shotsOnGoal: number;
  blockedShots: number;
}

interface TeamStats {
  teamId: string;
  games: number;
  wins: number;
  losses: number;
  otLosses: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  powerPlayPercentage: number;
  penaltyKillPercentage: number;
}

async function getPlayerStats(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const stats: PlayerStats = {
    playerId: id,
    games: 12,
    goals: 5,
    assists: 8,
    points: 13,
    penaltyMinutes: 4,
    shotsOnGoal: 32,
    blockedShots: 3,
  };
  return { status: 200, jsonBody: stats };
}

async function getTeamStats(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const stats: TeamStats = {
    teamId: id,
    games: 12,
    wins: 8,
    losses: 3,
    otLosses: 1,
    points: 17,
    goalsFor: 42,
    goalsAgainst: 28,
    powerPlayPercentage: 22.5,
    penaltyKillPercentage: 85.0,
  };
  return { status: 200, jsonBody: stats };
}

app.http('stats-player', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'stats/player/{id}',
  handler: getPlayerStats,
});

app.http('stats-team', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'stats/team/{id}',
  handler: getTeamStats,
});
