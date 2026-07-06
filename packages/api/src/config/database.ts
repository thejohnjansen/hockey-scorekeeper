import { CosmosClient, Database } from '@azure/cosmos';

let database: Database | null = null;

export function getCosmosDatabase(): Database {
  if (database) return database;

  const endpoint = process.env.COSMOS_ENDPOINT;
  const key = process.env.COSMOS_KEY;
  const databaseName = process.env.COSMOS_DATABASE || 'hockey-scorekeeper';

  if (!endpoint || !key) {
    throw new Error(
      'COSMOS_ENDPOINT and COSMOS_KEY environment variables must be set',
    );
  }

  const client = new CosmosClient({ endpoint, key });
  database = client.database(databaseName);
  return database;
}

/** Container names used in the application */
export const Containers = {
  Leagues: 'leagues',
  Teams: 'teams',
  Players: 'players',
  Venues: 'venues',
  Officials: 'officials',
  Games: 'games',
  GameRosters: 'game-rosters',
  Users: 'users',
} as const;
