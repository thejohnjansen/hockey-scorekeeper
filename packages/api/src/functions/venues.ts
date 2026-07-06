import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { Venue } from '@hockey-scorekeeper/shared';

const mockVenues: Venue[] = [
  {
    id: 'venue-1',
    name: 'Northside Ice Arena',
    address: '123 Frozen Lake Dr',
    rinkCount: 2,
  },
];

async function getVenues(_req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 200, jsonBody: mockVenues };
}

async function createVenue(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const body = (await req.json()) as Partial<Venue>;
  const newVenue: Venue = {
    id: `venue-${Date.now()}`,
    name: body.name || '',
    address: body.address || '',
    rinkCount: body.rinkCount || 1,
  };
  return { status: 201, jsonBody: newVenue };
}

async function updateVenue(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const body = (await req.json()) as Partial<Venue>;
  return { status: 200, jsonBody: { ...body, id } };
}

async function deleteVenue(_req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 204 };
}

app.http('venues-list', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'venues',
  handler: getVenues,
});

app.http('venues-create', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'venues',
  handler: createVenue,
});

app.http('venues-update', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'venues/{id}',
  handler: updateVenue,
});

app.http('venues-delete', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'venues/{id}',
  handler: deleteVenue,
});
