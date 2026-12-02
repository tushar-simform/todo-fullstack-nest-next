import { getCurrentUser } from "@/features/auth/dal";
import { TimezoneSync } from "./timezone-sync";

/** Reads the signed-in user (needs Suspense: it is request-time data). */
export async function TimezoneSyncLoader() {
  const user = await getCurrentUser();
  return user ? <TimezoneSync saved={user.timezone} /> : null;
}
