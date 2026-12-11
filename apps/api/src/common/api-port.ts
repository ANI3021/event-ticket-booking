/**
 * Hosts assign PORT in production. In development PORT often belongs to the web app,
 * because both start from one command, so the API has its own setting.
 */
export function apiPort(env: Record<string, string | undefined> = process.env): number {
  const port = env.NODE_ENV === 'production' ? env.PORT : env.API_PORT;
  return Number(port ?? 3000);
}
