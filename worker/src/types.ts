export interface Bindings {
  /** Neon connection string (secret). */
  DATABASE_URL?: string;
  /** JWT signing secret (secret). */
  JWT_SECRET?: string;
  /** Token lifetime, e.g. "7d". */
  JWT_EXPIRES_IN?: string;
  /** Comma-separated allowed CORS origins, or "*". */
  CORS_ORIGINS?: string;
  APP_VERSION?: string;
  APP_BUILD_NUMBER?: string;
  APP_FORCE_UPDATE?: string;
  APP_DOWNLOAD_URL?: string;
  APP_UPDATE_MESSAGE?: string;
}

export interface AppUser {
  sub: string;
  [key: string]: unknown;
}

export type Env = {
  Bindings: Bindings;
  Variables: { user: AppUser };
};