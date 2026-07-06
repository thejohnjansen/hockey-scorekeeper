import { HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import jwt from 'jsonwebtoken';
import { UserRole } from '@hockey-scorekeeper/shared';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
  teamId?: string;
}

export interface AuthenticatedRequest {
  user: AuthenticatedUser;
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

/**
 * Validates the JWT token from the Authorization header.
 * Returns the authenticated user or an error response.
 */
export function authenticateRequest(
  req: HttpRequest,
  _context: InvocationContext,
): AuthenticatedUser | HttpResponseInit {
  const authHeader = req.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      status: 401,
      jsonBody: { error: 'Missing or invalid Authorization header' },
    };
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthenticatedUser;
    return decoded;
  } catch {
    return {
      status: 401,
      jsonBody: { error: 'Invalid or expired token' },
    };
  }
}

/**
 * Checks if the result from authenticateRequest is an error response.
 */
export function isAuthError(
  result: AuthenticatedUser | HttpResponseInit,
): result is HttpResponseInit {
  return 'status' in result;
}

/**
 * Checks if the user has one of the required roles.
 */
export function authorizeRoles(
  user: AuthenticatedUser,
  allowedRoles: UserRole[],
): HttpResponseInit | null {
  if (!allowedRoles.includes(user.role)) {
    return {
      status: 403,
      jsonBody: { error: 'Insufficient permissions' },
    };
  }
  return null;
}
