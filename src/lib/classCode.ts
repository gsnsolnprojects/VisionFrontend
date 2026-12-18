/**
 * The class code someone arrived with (/join/<code>), kept in this browser tab while they sign up
 * or sign in. The verification email's link carries it too, so it also works on another device.
 */
const KEY = "visionm.classCode";

/** "bvc 7k4mq" -> "BVC-7K4MQ"; null when it can't be a class code (same rule as the backend) */
export const formatClassCode = (value: string | null | undefined): string | null => {
  const code = (value ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return code.length === 8 ? `${code.slice(0, 3)}-${code.slice(3)}` : null;
};

export const rememberClassCode = (value: string | null) => {
  const code = formatClassCode(value);
  if (!code) return;
  try {
    sessionStorage.setItem(KEY, code);
  } catch {
    // storage blocked: they can type the code again after signing in
  }
};

export const getClassCode = (): string | null => {
  try {
    return formatClassCode(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
};

export const clearClassCode = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};

export const classLink = (code: string) => `${window.location.origin}/join/${code}`;

/** Where to go once signed in: finish joining the class first, if there is one */
export const afterSignInPath = () => {
  const code = getClassCode();
  return code ? `/join/${code}` : "/dashboard";
};
