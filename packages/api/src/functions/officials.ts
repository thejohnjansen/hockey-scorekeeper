import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { Official } from '@hockey-scorekeeper/shared';

const mockOfficials: Official[] = [
  {
    id: 'official-1',
    firstName: 'Mike',
    lastName: 'Referee',
    certLevel: 'Level 3',
  },
];

async function getOfficials(_req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 200, jsonBody: mockOfficials };
}

async function createOfficial(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const body = (await req.json()) as Partial<Official>;
  const newOfficial: Official = {
    id: `official-${Date.now()}`,
    firstName: body.firstName || '',
    lastName: body.lastName || '',
    certLevel: body.certLevel || '',
  };
  return { status: 201, jsonBody: newOfficial };
}

async function updateOfficial(req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  const id = req.params.id;
  const body = (await req.json()) as Partial<Official>;
  return { status: 200, jsonBody: { ...body, id } };
}

async function deleteOfficial(_req: HttpRequest, _context: InvocationContext): Promise<HttpResponseInit> {
  return { status: 204 };
}

app.http('officials-list', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'officials',
  handler: getOfficials,
});

app.http('officials-create', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'officials',
  handler: createOfficial,
});

app.http('officials-update', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'officials/{id}',
  handler: updateOfficial,
});

app.http('officials-delete', {
  methods: ['DELETE'],
  authLevel: 'anonymous',
  route: 'officials/{id}',
  handler: deleteOfficial,
});
