export function apiPort(env: Record<string, string | undefined> = process.env): number {
  return Number(env.PORT ?? 3000);
}
