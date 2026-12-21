/** Whether this student has been through the Introduction, remembered in this browser */
const key = (userId?: string) => `visionm_intro_done_${userId ?? "anon"}`;

export const isIntroDone = (userId?: string) => {
  try {
    return !!localStorage.getItem(key(userId));
  } catch {
    return false;
  }
};

export const markIntroDone = (userId?: string) => {
  try {
    localStorage.setItem(key(userId), "1");
  } catch {
    // a convenience only
  }
};
