/** Shot location zones on the net (goalie's perspective) */
export enum ShotLocation {
  GloveHigh = 1,
  BlockerHigh = 2,
  GloveLow = 3,
  BlockerLow = 4,
  FiveHole = 5,
}

/** Shot type classifications */
export enum ShotType {
  Wrist = 'wrist',
  Slap = 'slap',
  Rebound = 'rebound',
  Tip = 'tip',
}

/** Common penalty types in youth hockey */
export enum PenaltyType {
  Tripping = 'tripping',
  Hooking = 'hooking',
  Slashing = 'slashing',
  CrossChecking = 'cross-checking',
  Roughing = 'roughing',
  HighSticking = 'high-sticking',
  Interference = 'interference',
  Boarding = 'boarding',
  Holding = 'holding',
  DelayOfGame = 'delay-of-game',
  Other = 'other',
}

/** Player positions */
export enum Position {
  Forward = 'F',
  Defense = 'D',
  Goalie = 'G',
}

/** Game lifecycle status */
export enum GameStatus {
  Scheduled = 'scheduled',
  InProgress = 'in_progress',
  Final = 'final',
}

/** Application user roles */
export enum UserRole {
  LeagueAdmin = 'league_admin',
  TeamAdmin = 'team_admin',
  Scorekeeper = 'scorekeeper',
  Coach = 'coach',
}

/** Penalty expiration reason */
export enum PenaltyExpiredBy {
  Goal = 'goal',
  Time = 'time',
}
