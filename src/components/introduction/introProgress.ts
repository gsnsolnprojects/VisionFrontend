import { useEffect, useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { apiRequest } from "@/lib/api/config";

/**
 * Whether this student has been through the Introduction. Saved on the server, so it follows them
 * to any computer and an account reset clears it. Asked once per page load.
 */
let known: { userId: string; done: Promise<boolean> } | null = null;

const askIntroDone = (userId: string) => {
  if (known?.userId !== userId) {
    const asked = {
      userId,
      done: apiRequest<{ done: boolean }>("/playground/intro", { maxRetries: 1 })
        .then((json) => json.done)
        .catch(() => {
          // Not remembered, so the next screen asks again
          if (known === asked) known = null;
          return false;
        }),
    };
    known = asked;
  }
  return known.done;
};

/** null while it isn't known yet */
export const useIntroDone = (): boolean | null => {
  const { user } = useProfile();
  const userId = user?.id;
  const [done, setDone] = useState<boolean | null>(null);
  useEffect(() => {
    if (!userId) return;
    let current = true;
    void askIntroDone(userId).then((d) => current && setDone(d));
    return () => {
      current = false;
    };
  }, [userId]);
  return done;
};

export const markIntroDone = (userId: string) => {
  known = { userId, done: Promise.resolve(true) };
  // A convenience for the student, so a failed save never interrupts them
  void apiRequest("/playground/intro/done", { method: "POST", maxRetries: 1 }).catch(() => undefined);
};
