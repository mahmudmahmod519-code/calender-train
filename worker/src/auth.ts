import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import bcrypt from 'bcryptjs';

export interface AuthUser {
  sub: string;
  [key: string]: unknown;
}

/** Convert a short duration like "7d" / "12h" / "30m" into seconds. */
export function durationToSeconds(value: string): number {
  const match = /^(\d+)([smhd])?$/.exec(value.trim());
  if (!match) return 7 * 24 * 60 * 60;
  const amount = Number(match[1]);
  const unit = match[2] ?? 's';
  const factor = { s: 1, m: 60, h: 3600, d: 86400 }[unit] as number;
  return amount * factor;
}

export async function signToken(
  userId: string,
  secret: string,
  expiresIn = '7d',
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(now)
    // jose treats a numeric expiration as an absolute UNIX timestamp.
    .setExpirationTime(now + durationToSeconds(expiresIn))
    .sign(new TextEncoder().encode(secret));
}

export async function verifyToken(
  token: string,
  secret: string,
): Promise<JWTPayload & AuthUser> {
  const { payload } = await jwtVerify(
    token,
    new TextEncoder().encode(secret),
  );
  return payload as JWTPayload & AuthUser;
}

export const hashPassword = (password: string): Promise<string> =>
  bcrypt.hash(password, 10);

export const comparePassword = (
  password: string,
  hash: string,
): Promise<boolean> => bcrypt.compare(password, hash);

/** Extract a bearer token from an Authorization header, or null. */
export function bearerToken(headerValue: string | undefined): string | null {
  if (!headerValue) return null;
  const [scheme, token] = headerValue.split(' ');
  if (!token || scheme.toLowerCase() !== 'bearer') return null;
  return token;
}