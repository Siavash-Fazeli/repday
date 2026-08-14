export const LAUNCH_SPLASH_DURATION_MS = 2500;

export function shouldShowLaunchSplash(elapsedMs: number): boolean {
  return Math.max(0, elapsedMs) < LAUNCH_SPLASH_DURATION_MS;
}
