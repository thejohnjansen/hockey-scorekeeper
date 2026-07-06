# Hockey Scorekeeper

A youth ice hockey scoring application built as a monorepo with TypeScript.

## Architecture

- **Monorepo** using npm workspaces
- **`/packages/shared`** — TypeScript interfaces, enums, and types for the domain model
- **`/packages/api`** — Azure Functions v4 (Node.js) REST API with Cosmos DB
- **`/packages/app`** — Web UI built with Vite, FAST Element v2, and Fluent UI Web Components

## Prerequisites

- Node.js 20+
- npm 10+
- Azure Functions Core Tools v4 (for local API development)
- Azure Cosmos DB (or the emulator for local development)

## Getting Started

```bash
# Install all dependencies
npm install

# Build all packages
npm run build

# Run the web app in development mode
npm run dev:app

# Run the API locally
npm run dev:api
```

## Project Structure

```
hockey-scorekeeper/
├── packages/
│   ├── shared/          # Domain types and interfaces
│   │   └── src/
│   ├── api/             # Azure Functions REST API
│   │   └── src/
│   │       ├── functions/   # HTTP-triggered functions
│   │       ├── middleware/  # Auth middleware
│   │       └── config/      # DB connection config
│   └── app/             # Web application (SPA)
│       ├── src/
│       │   ├── components/  # FAST web components
│       │   ├── pages/       # Route pages
│       │   └── styles/      # Design tokens & global styles
│       └── public/
├── package.json         # Root workspace config
├── tsconfig.json        # Root TS config with project references
└── README.md
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run build` | Build all packages (tsc --build) |
| `npm run dev:app` | Start web app dev server |
| `npm run dev:api` | Start Azure Functions locally |
| `npm run lint` | Run ESLint across all packages |
| `npm run format` | Format code with Prettier |

## Environment Variables

Create a `.env` file in `packages/api/` with:

```env
COSMOS_ENDPOINT=https://your-account.documents.azure.com:443/
COSMOS_KEY=your-key-here
COSMOS_DATABASE=hockey-scorekeeper
JWT_SECRET=your-jwt-secret
```

## License

Private — All rights reserved.
