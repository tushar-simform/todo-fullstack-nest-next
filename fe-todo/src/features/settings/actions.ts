"use server";

import { unstable_rethrow } from "next/navigation";
import { API_PATHS } from "@/constants";
import { apiRequest } from "@/lib/api/client";

/** Best effort: reminder emails depend on the user's timezone; a failure is retried on the next page load. */
export async function saveTimezoneAction(timezone: string): Promise<void> {
  try {
    await apiRequest(API_PATHS.usersMe, {
      method: "PATCH",
      body: JSON.stringify({ timezone }),
    });
  } catch (error) {
    unstable_rethrow(error);
  }
}
