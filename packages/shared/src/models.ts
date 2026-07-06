import { GameStatus, PenaltyExpiredBy, PenaltyType, Position, ShotLocation, ShotType, UserRole } from './enums.js';

// ─── Core Entities ───────────────────────────────────────────────────────────

export interface League {
  id: string;
  name: string;
  /** Season identifier, e.g. "2026-2027" */
  season: string;
}

export interface Team {
  id: string;
  leagueId: string;
  name: string;
  abbreviation: string;
  homeVenueId: string;
}

export interface Player {
  id: string;
  teamId: string;
  firstName: string;
  lastName: string;
  jerseyNumber: number;
  position: Position;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  rinkCount: number;
}

export interface Official {
  id: string;
  firstName: string;
  lastName: string;
  certLevel: string;
}

// ─── Game & Events ───────────────────────────────────────────────────────────

export interface Game {
  id: string;
  leagueId: string;
  homeTeamId: string;
  awayTeamId: string;
  venueId: string;
  dateTime: string;
  officialIds: string[];
  status: GameStatus;
  periods: Period[];
}

export interface Period {
  periodNumber: number;
  startTime: string | null;
  endTime: string | null;
  events: GameEvent[];
}

// ─── Game Events (Discriminated Union) ───────────────────────────────────────

export type GameEvent = GoalEvent | PenaltyEvent | ShotOnGoalEvent | BlockedShotEvent;

export interface GoalEvent {
  type: 'goal';
  timestamp: string;
  teamId: string;
  scorerJersey: number;
  assistJerseys: number[];
  shotLocation: ShotLocation;
  shotType: ShotType;
}

export interface PenaltyEvent {
  type: 'penalty';
  timestamp: string;
  teamId: string;
  playerJersey: number;
  /** Penalty duration in minutes */
  duration: 2 | 4 | 5 | 10;
  penaltyType: PenaltyType;
  expiresAt: string | null;
  expiredBy: PenaltyExpiredBy | null;
}

export interface ShotOnGoalEvent {
  type: 'shot_on_goal';
  timestamp: string;
  teamId: string;
  shooterJersey: number;
  shotLocation: ShotLocation;
  saved: boolean;
}

export interface BlockedShotEvent {
  type: 'blocked_shot';
  timestamp: string;
  teamId: string;
  blockerJersey: number;
}

// ─── Game Roster ─────────────────────────────────────────────────────────────

export interface GameRoster {
  gameId: string;
  teamId: string;
  playerIds: string[];
  scratchedPlayerIds: string[];
}

// ─── User ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  /** Only set for team_admin role */
  teamId?: string;
}
